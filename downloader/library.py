"""Read track metadata and rank YouTube candidates."""

import csv
import re
import unicodedata
from dataclasses import dataclass
from difflib import SequenceMatcher
from pathlib import Path


FIELDS = {
    "title": ("track name", "track title", "song name", "song title", "title", "track", "song", "name"),
    "artist": ("artist name s", "artist names", "artist name", "track artist", "artists", "artist", "performer"),
    "album": ("album name", "album title", "album", "release"),
    "duration": ("duration ms", "track duration ms", "duration milliseconds", "duration", "duration sec", "duration seconds", "length", "runtime", "time"),
    "isrc": ("isrc",),
    "uri": ("track uri", "spotify uri", "spotify id", "track id"),
}
OPTIONAL = ("album", "duration", "isrc", "uri")
MARKERS = {
    "live": r"live(?:\s+(?:at|from|in|on|version|recording)\b.*)?",
    "acoustic": r"(?:acoustic|unplugged)(?:\s+(?:version|session|mix))?",
    "remix": r".*\bremix(?:ed)?\b.*|.*\bmix$",
    "remaster": r".*\bremaster(?:ed)?\b.*",
    "edit": r".*\b(?:radio edit|single edit|video edit|extended edit|extended version)\b.*",
    "cover": r".*\bcover\b.*",
    "instrumental": r"instrumental(?: version)?",
    "karaoke": r".*\bkaraoke\b.*",
    "speed": r".*\b(?:sped up|slowed|nightcore|slow motion|reverb)\b.*",
    "rerecording": r".*\b(?:rerecorded|re recorded|taylor s version|taylors version)\b.*",
}
EXTRA_VERSION = re.compile(r"\b(?:cover|karaoke|instrumental|remix|nightcore|sped up|slowed|live|acoustic|remaster(?:ed)?)\b")
PRESENTATION = re.compile(
    r"(?:\s*[-–—]\s*|\s*[\[(]\s*)?(?:official\s+(?:hd\s+)?(?:music\s+)?(?:audio|video|visualizer|lyric video)|"
    r"(?:official\s+)?(?:lyrics?|lyric video|visuali[sz]er|music video)|official\s+audio\s+only)\s*[\])]?$", re.I
)


def normalize(value):
    value = unicodedata.normalize("NFKC", str(value or "")).casefold()
    return " ".join("".join(c if c.isalnum() or unicodedata.category(c).startswith("M") else " " for c in value).split())


def similarity(left, right):
    if not left or not right:
        return 0.0
    return SequenceMatcher(None, left, right, autojunk=False).ratio()


def contains(words, phrase):
    return bool(phrase) and f" {phrase} " in f" {words} "


def duration_seconds(value, header):
    if value in (None, ""):
        return None
    value = str(value).strip()
    try:
        if ":" in value:
            parts = value.split(":")
            if len(parts) not in (2, 3):
                return None
            seconds = sum(float(part) * 60 ** index for index, part in enumerate(reversed(parts)))
        else:
            seconds = float(value)
            if contains(normalize(header), "ms") or contains(normalize(header), "milliseconds"):
                seconds /= 1000
        return seconds if 0 < seconds < 86400 else None
    except ValueError:
        return None


@dataclass(frozen=True)
class Track:
    row: int
    title: str
    artist: str
    album: str = ""
    seconds: float | None = None
    isrc: str = ""
    uri: str = ""

    @property
    def display(self):
        return " — ".join(value for value in (self.title, self.artist) if value) or f"Spreadsheet row {self.row}"

    @property
    def artists(self):
        return [name.strip() for name in re.split(r";|\s+(?:feat\.?|ft\.?)\s+", self.artist, flags=re.I) if name.strip()]


@dataclass
class Sheet:
    headers: tuple[str, ...]
    rows: list[tuple[int, tuple]]
    suggested: dict[str, int]

    def tracks(self, mapping):
        def get(row, field):
            index = mapping.get(field)
            return row[index] if index is not None and index < len(row) else None

        duration_column = mapping.get("duration")
        duration_header = self.headers[duration_column] if duration_column is not None else ""
        tracks = []
        for number, row in self.rows:
            fields = {field: str(get(row, field) or "").strip() for field in FIELDS if field != "duration"}
            tracks.append(Track(number, seconds=duration_seconds(get(row, "duration"), duration_header), **fields))
        return tracks


def sheet_names(path):
    if path.suffix.lower() == ".csv":
        return []
    from openpyxl import load_workbook

    workbook = load_workbook(path, read_only=True, data_only=True, keep_links=False)
    try:
        return list(workbook.sheetnames)
    finally:
        workbook.close()


def read_sheet(path: Path, tab=None):
    if path.suffix.lower() == ".xlsx":
        from openpyxl import load_workbook

        workbook = load_workbook(path, read_only=True, data_only=True, keep_links=False)
        try:
            sheet = workbook[tab] if tab else workbook.active
            return read_rows(sheet.iter_rows(values_only=True))
        finally:
            workbook.close()

    if path.suffix.lower() != ".csv":
        raise ValueError("Choose a CSV or Excel (.xlsx) file.")
    for encoding in ("utf-8-sig", "utf-16", "cp1252"):
        try:
            with path.open(encoding=encoding, newline="") as source:
                sample = source.read(8192)
                source.seek(0)
                try:
                    dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
                except csv.Error:
                    dialect = csv.excel
                return read_rows(csv.reader(source, dialect))
        except UnicodeError:
            continue
    raise ValueError("The CSV encoding could not be read. Save it as UTF-8 CSV and try again.")


def read_rows(rows):
    def populated(row):
        return any(value is not None and str(value).strip() for value in row)

    numbered = ((number, tuple(row)) for number, row in enumerate(rows, 1))
    header = next((row for _, row in numbered if populated(row)), ())
    headers = tuple(str(value or "").strip() or f"Column {index}" for index, value in enumerate(header, 1))
    keys = [normalize(value) for value in header]
    guessed = {}
    for field, aliases in FIELDS.items():
        found = next((keys.index(alias) for alias in aliases if alias in keys), None)
        if found is not None:
            guessed[field] = found
    records = [(number, row) for number, row in numbered if populated(row)]
    if not headers or not records:
        raise ValueError("The selected sheet needs a header row and at least one track.")
    return Sheet(headers, records, guessed)


def split_title(title, artists):
    title = re.sub(r"^\s*[\[\(](?:official\s+)?(?:mv|audio|lyrics)[\]\)]\s*", "", title, flags=re.I)
    title = PRESENTATION.sub("", title.strip()).strip(" -–—")
    pieces = re.split(r"\s+[-–—|]\s+", title)
    if len(pieces) > 1 and normalize(pieces[0]) in artists:
        pieces.pop(0)
    qualifiers = re.findall(r"[\[(]([^\])]+)[\])]", " - ".join(pieces))
    qualifiers.extend(pieces[1:])
    versions = {
        marker for marker, pattern in MARKERS.items()
        if any(re.fullmatch(pattern, normalize(piece)) for piece in qualifiers)
    }
    base = re.sub(r"[\[(][^\])]+[\])]", "", pieces[0])
    return normalize(base), versions, normalize(" - ".join(pieces))


@dataclass(frozen=True)
class Candidate:
    id: str
    title: str
    channel: str
    seconds: float | None
    score: int
    evidence: str
    eligible: bool
    confidence: str = "legacy"

    @property
    def url(self):
        return f"https://www.youtube.com/watch?v={self.id}"


def rank_candidates(track, entries):
    artists = [normalize(name) for name in track.artists]
    expected, expected_versions, full_expected = split_title(track.title, artists)
    candidates = []
    for entry in entries:
        video_id = entry.get("id") or ""
        if not re.fullmatch(r"[\w-]{11}", video_id, re.ASCII):
            continue
        title = entry.get("title") or "Untitled video"
        channel = entry.get("channel") or entry.get("uploader") or ""
        metadata_title = entry.get("track") or title
        base, versions, full_title = split_title(metadata_title, artists)
        if metadata_title != title:
            versions |= split_title(title, artists)[1]
        title_score = max(similarity(expected, base), similarity(full_expected, full_title))
        if expected and contains(base, expected):
            title_score = max(title_score, 0.79)
        seconds = entry.get("duration")
        seconds = float(seconds) if isinstance(seconds, (int, float)) and seconds > 0 else None
        difference = abs(track.seconds - seconds) if track.seconds is not None and seconds is not None else None
        description = (entry.get("description") or "")[:1600]
        licensed_audio = channel.casefold().endswith(" - topic") or description.lstrip().startswith("Provided to YouTube by ")
        metadata_artist = entry.get("artists") or entry.get("artist") or ""
        if isinstance(metadata_artist, list):
            metadata_artist = " ".join(metadata_artist)
        credits = normalize(f"{metadata_artist} {title} {channel}")
        present_artists = [artist for artist in artists if contains(credits, artist)]
        artist_match = bool(present_artists)
        primary = bool(artists and artists[0] in present_artists)
        if artists and normalize(channel).replace(" ", "") == artists[0].replace(" ", "") + "vevo":
            primary = artist_match = True
        # A credited guest alone is insufficient to identify a recording.
        main_credit = primary or (len(present_artists) >= 2 and licensed_audio)
        # Catch alternate versions outside the usual brackets and dash separators.
        unexpected = set(EXTRA_VERSION.findall(normalize(title))) - set(EXTRA_VERSION.findall(normalize(track.title)))
        album = normalize(track.album)
        video_album = normalize(entry.get("album"))
        album_match = bool(album and video_album) and (contains(video_album, album) or contains(album, video_album))
        exact_isrc = bool(track.isrc and contains(normalize(description), normalize(track.isrc)))
        album_conflict = bool(album and video_album and not album_match and not exact_isrc)
        version_conflict = versions != expected_versions or bool(unexpected)
        # Matching the category alone is insufficient for named mixes and edits.
        specific_version = versions & {"remix", "edit", "speed", "remaster", "live"}
        if specific_version and similarity(full_expected, full_title) < 0.85 and not exact_isrc:
            version_conflict = True
        available = entry.get("availability") not in {"private", "premium_only", "subscriber_only", "needs_auth"}
        available &= entry.get("live_status") not in {"is_live", "is_upcoming"}
        music_video = bool(re.search(r"\b(?:music|official)\s+video\b", title, re.I))
        time_match = difference is not None and difference <= (3 if music_video else 6)
        # Confidence describes recording identity, independent of competing uploads.
        exact_title = bool(expected and (expected == base or full_expected == full_title))
        strong_source = exact_isrc or licensed_audio or album_match
        explicit_artist = normalize(metadata_artist)
        credit_conflict = explicit_artist and not any(contains(explicit_artist, artist) for artist in artists)
        compatible = not credit_conflict and available and not version_conflict and bool(expected)
        precise_time = difference is not None and difference <= 2
        close_time = difference is not None and difference <= min(10, track.seconds * .04)
        identity = exact_isrc and title_score >= .80 and artist_match
        strong = compatible and not album_conflict and (
            (identity and (difference is None or time_match)) or
            (primary and exact_title and precise_time))
        similar_title = title_score >= .88 or (
            strong_source and title_score >= .79 and len(expected) >= 6 and contains(base, expected))
        likely = compatible and main_credit and (
            (not album_conflict and (
                (time_match and similar_title) or
                (exact_title and strong_source and close_time and not music_video) or
                (exact_title and licensed_audio and album_match and difference is None))) or
            (album_conflict and exact_title and primary and precise_time and licensed_audio))
        confidence = "strong" if strong else "likely" if likely else "review"
        eligible = confidence != "review"
        score = round(title_score * 44 + (24 if artist_match else 0) + (5 if len(present_artists) > 1 else 0)
                      + (18 if time_match else 0) + (10 if licensed_audio else 0) + (12 if album_match else 0)
                      + (26 if exact_isrc else 0) - (30 if version_conflict else 0) - (18 if album_conflict else 0)
                      - (min(30, difference // 3) if difference is not None and not time_match else 0)
                      - (30 if not available else 0))
        evidence = [f"{difference:.0f}s runtime difference" if difference is not None else "runtime unverified"]
        if credit_conflict:
            evidence.append("different credited artist")
        if not exact_title:
            evidence.append("title differs")
        if licensed_audio:
            evidence.append("label audio")
        if album_match:
            evidence.append("album matches")
        elif album_conflict:
            evidence.append("different release")
        if exact_isrc:
            evidence.append("ISRC matches")
        if version_conflict:
            evidence.append("different version")
        if not artist_match:
            evidence.append("artist unverified")
        if not available:
            evidence.append("restricted upload")
        candidates.append(Candidate(video_id, title, channel, seconds, score, ", ".join(evidence), eligible, confidence))
    return sorted(candidates, key=match_priority, reverse=True)


def match_priority(item):
    return item.eligible, item.confidence == "strong", item.score


def best_match(candidates):
    return max((item for item in candidates if item.eligible), key=match_priority, default=None)
