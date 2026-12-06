"""Search and download jobs, with a local checkpoint for interrupted batches."""

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from contextlib import contextmanager
from dataclasses import asdict, dataclass, field
from pathlib import Path

from .library import Candidate, best_match, rank_candidates, split_title


QUALITY = {"Best available": None, "MP3 · 320 kbps": 320, "MP3 · 192 kbps": 192, "MP3 · 128 kbps": 128}
CREATION_FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0)


class Cancelled(Exception):
    pass


class QuietLogger:
    def debug(self, _message):
        pass

    info = warning = error = debug


@dataclass
class Result:
    status: str
    reason: str = ""
    candidates: list[Candidate] = field(default_factory=list)
    selected: Candidate | None = None
    file: str = ""


def job_key(tracks, destination, quality):
    data = json.dumps([str(destination.resolve()), quality, [asdict(track) for track in tracks]], ensure_ascii=False)
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


class Checkpoint:
    def __init__(self, key, state_dir=None):
        base = state_dir or Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "TrackHarbor" / "sessions"
        self.path = base / f"{key}.json"

    def load(self):
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
            return {
                int(row): Result(
                    item["status"], item["reason"], [Candidate(**candidate) for candidate in item["candidates"]],
                    Candidate(**item["selected"]) if item["selected"] else None, item["file"],
                )
                for row, item in raw.items()
            }
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            return {}

    @contextmanager
    def lock(self):
        import msvcrt

        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.with_suffix(".lock").open("a+b") as lock:
            lock.seek(0)
            try:
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            except OSError as exc:
                raise RuntimeError("This batch is already open in another TrackHarbor window.") from exc
            try:
                yield
            finally:
                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)

    def save(self, results):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=self.path.parent, delete=False) as file:
            temporary = Path(file.name)
            try:
                json.dump({row: asdict(item) for row, item in results.items()}, file, ensure_ascii=False)
                file.close()
                temporary.replace(self.path)
            finally:
                temporary.unlink(missing_ok=True)


def executable(name):
    suffix = ".exe" if os.name == "nt" else ""
    bundled = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parents[1])) / "bin" / f"{name}{suffix}"
    return str(bundled) if bundled.is_file() else shutil.which(name)


def ffmpeg_path():
    found = executable("ffmpeg")
    if found:
        return found
    try:
        from imageio_ffmpeg import get_ffmpeg_exe

        return get_ffmpeg_exe()
    except (ImportError, RuntimeError):
        return None


class Service:
    def __init__(self, stop=None):
        self.stop = stop or threading.Event()
        self.node = executable("node")
        self.ffmpeg = ffmpeg_path()

    def check(self):
        if self.stop.is_set():
            raise Cancelled()

    def extractor(self, **custom):
        try:
            from yt_dlp import YoutubeDL
        except ImportError as exc:
            raise RuntimeError("The YouTube search component is missing. See the setup instructions.") from exc
        options = {
            "quiet": True, "no_warnings": True, "noplaylist": True,
            "logger": QuietLogger(),
            "socket_timeout": 12, "retries": 1, "fragment_retries": 1, "extractor_retries": 1,
            "js_runtimes": {"node": {"path": self.node}} if self.node else {},
        }
        if self.ffmpeg:
            options["ffmpeg_location"] = self.ffmpeg
        return YoutubeDL({**options, **custom})

    def search(self, track):
        artist = " ".join(track.artists[:2])
        queries = [f"{track.title} {artist}"]
        if track.album:
            title, versions, _ = split_title(track.title, [])
            queries.append(f"{track.title if versions else title} {track.artists[0]} {track.album}")
        entries = {}
        for query in queries:
            self.check()
            with self.extractor(extract_flat="in_playlist") as client:
                result = client.extract_info(f"ytsearch8:{query[:260]}", download=False)
                entries.update({entry["id"]: entry for entry in (result or {}).get("entries", []) if entry and entry.get("id")})
            ranked = rank_candidates(track, entries.values())
            leading = best_match(ranked)
            if leading and ("ISRC matches" in leading.evidence or
                            ("label audio" in leading.evidence and (not track.album or "album matches" in leading.evidence))):
                return ranked[:5]
        # Flat search often omits soundtrack credits or album information.
        to_probe = [candidate for candidate in ranked if candidate.score >= 47][:3]
        for candidate in to_probe:
            self.check()
            try:
                with self.extractor() as client:
                    details = client.extract_info(candidate.url, download=False)
                    if details:
                        known = {key: value for key, value in details.items() if value is not None}
                        entries[candidate.id] = {**entries[candidate.id], **known}
            except Exception:
                self.check()
        self.check()
        return rank_candidates(track, entries.values())[:5]

    def download(self, track, candidate, folder, quality, progress):
        self.check()
        bitrate = QUALITY[quality]
        if bitrate and not self.ffmpeg:
            raise RuntimeError("FFmpeg is needed for MP3 conversion.")

        def hook(event):
            self.check()
            if event.get("status") == "downloading":
                total = event.get("total_bytes") or event.get("total_bytes_estimate")
                done = event.get("downloaded_bytes", 0)
                progress(min(done / total, 1) if total else None, "Receiving audio")

        folder.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix=".trackharbor-", dir=folder) as temporary:
            staging = Path(temporary)
            with self.extractor(
                format="bestaudio/best", paths={"home": str(staging)},
                outtmpl="source.%(ext)s", progress_hooks=[hook],
            ) as client:
                info = client.extract_info(candidate.url, download=True)
                source = Path(client.prepare_filename(info))
            self.check()
            if not source.is_file() or source.stat().st_size == 0:
                raise RuntimeError("The source returned no complete audio file.")

            pattern = r"[<>:\"/\\|?*\x00-\x1f]"
            stem = re.sub(pattern, "_", f"{track.artist} - {track.title}").strip(". ")[:125].rstrip(". ")
            identifier = hashlib.sha256(f"{track.title}\x00{track.artist}\x00{track.album}\x00{track.uri}".encode()).hexdigest()[:8]
            suffix = f" [{candidate.id}-{identifier}]"
            if bitrate or info.get("vcodec") != "none":
                if not self.ffmpeg:
                    raise RuntimeError("FFmpeg is needed to extract audio from this upload.")
                progress(None, "Converting to MP3" if bitrate else "Extracting source audio")
                if bitrate:
                    ext = f"{bitrate}k.mp3"
                    codec = ["-c:a", "libmp3lame", "-b:a", f"{bitrate}k"]
                else:
                    acodec = info.get("acodec") or ""
                    ext = "m4a" if acodec.startswith(("mp4a", "aac")) else "mka"
                    codec = ["-c:a", "copy"]
                converted = staging / f"audio.{ext}"
                self.convert(source, converted, codec, track)
                source = converted
            else:
                ext = source.suffix.lstrip(".")

            self.check()
            destination = folder / f"{stem}{suffix}.{ext}"
            source.replace(destination)
            return destination

    def convert(self, source, destination, codec, track):
        command = [self.ffmpeg, "-nostdin", "-hide_banner", "-loglevel", "error", "-i", str(source),
                   "-map", "0:a:0", *codec, "-metadata", f"title={track.title}",
                   "-metadata", f"artist={track.artist}", "-metadata", f"album={track.album}", str(destination)]
        with tempfile.TemporaryFile() as errors:
            with subprocess.Popen(command, stderr=errors, creationflags=CREATION_FLAGS) as process:
                while process.poll() is None:
                    if self.stop.wait(0.1):
                        process.terminate()
                        raise Cancelled()
                if process.returncode:
                    errors.seek(0)
                    detail = errors.read().decode(errors="replace").strip()
                    raise RuntimeError(detail or "FFmpeg could not process this track.")


def short_error(exc):
    message = re.sub(r"\x1b\[[0-9;]*m", "", " ".join(str(exc).split()))
    return message[:420] or type(exc).__name__


def run_batch(tracks, folder, quality, checkpoint, results, notify, stop, retry=None, service=None):
    service = service or Service(stop)
    indexed = {track.row: track for track in tracks}
    rows = list(retry) if retry is not None else list(indexed)

    def update(row, result):
        results[row] = result
        checkpoint.save(results)
        notify("result", (row, result))

    for number, row in enumerate(rows, 1):
        service.check()
        track = indexed[row]
        notify("progress", ("Searching YouTube", number, len(rows), track.display, None, ""))
        old = results.get(row)
        if old and old.status == "Downloaded" and Path(old.file).is_file():
            continue
        approved = retry.get(row) if retry is not None else None
        if approved:
            update(row, Result("Matched", candidates=old.candidates if old else [approved], selected=approved))
            continue
        if old and old.selected:
            continue
        if old and retry is None and old.status not in {"Search failed"}:
            continue
        if not track.title or not track.artist:
            update(row, Result("Missing metadata", "The spreadsheet row needs both a track title and an artist."))
            continue
        try:
            candidates = service.search(track)
        except Exception as exc:
            service.check()
            update(row, Result("Search failed", short_error(exc)))
            continue
        selected = best_match(candidates)
        if selected:
            update(row, Result("Matched", candidates=candidates, selected=selected))
        elif candidates:
            update(row, Result("Review match", "No single candidate met the recording and version checks.", candidates))
        else:
            update(row, Result("No match", "YouTube returned no usable video candidates."))

    downloads = [row for row in rows if row in results and results[row].selected and (
        results[row].status != "Downloaded" or not Path(results[row].file).is_file()
    ) and (retry is not None or results[row].status != "Download failed")]
    for number, row in enumerate(downloads, 1):
        service.check()
        track, result = indexed[row], results[row]

        def progress(fraction, detail):
            notify("progress", ("Downloading", number, len(downloads), track.display, fraction, detail))

        progress(0, "Preparing audio")
        try:
            path = service.download(track, result.selected, folder, quality, progress)
            updated = Result("Downloaded", candidates=result.candidates, selected=result.selected, file=str(path))
        except Exception as exc:
            service.check()
            updated = Result("Download failed", short_error(exc), result.candidates, result.selected)
        update(row, updated)
