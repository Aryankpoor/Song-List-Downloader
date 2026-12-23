"""Local library summaries and two-anchor track ranking using the standard library."""

import math
import re
from collections import Counter
from dataclasses import dataclass
from statistics import mean, median

from .library import normalize


# Difference scales define a distance of 1 within a feature, before clipping.
BLOCKS = {
    "feel": (("energy", 1), ("danceability", 1), ("valence", 1)),
    "texture": (("acousticness", 1), ("instrumentalness", 1), ("speechiness", 1), ("liveness", 1)),
    "pace": (("tempo", 60),),
    "era": (("year", 40),),
    "duration": (("seconds", 240),),
}
WEIGHTS = {"feel": 3, "texture": 3, "pace": 2, "era": 1, "duration": 1, "genre": 1}


@dataclass(frozen=True)
class Recording:
    row: int
    id: str
    title: str
    artists: tuple[str, ...]
    genres: frozenset[str]
    features: dict[str, float]


@dataclass(frozen=True)
class Bridge:
    track: Recording
    score: float
    from_a: float
    from_b: float
    coverage: float
    differences: dict[str, tuple[float, float]]


def _number(value, low, high):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if math.isfinite(number) and low <= number <= high else None


def _year(value):
    # Exportify dates can be ISO, year only, or converted by Excel to M/D/YYYY.
    match = re.search(r"(?<!\d)(\d{4})(?!\d)", str(value or ""))
    return _number(match[1], 1800, 2200) if match else None


def recordings(sheet, tracks):
    """Keep the user's current mapping and worksheet. Extra columns never affect checkpoint keys."""
    headers = [normalize(header) for header in sheet.headers]
    by_row = {track.row: track for track in tracks}
    unique = {}
    for number, cells in sheet.rows:
        track = by_row.get(number)
        if not track or not track.title:
            continue
        row = dict(zip(headers, cells))
        artists = tuple(dict.fromkeys(track.artists))
        genres = frozenset(part.strip().casefold() for part in
                           re.split("[;,]", str(row.get("genres") or row.get("genre") or "")) if part.strip())
        features = {}
        for block in ("feel", "texture"):
            for key, _ in BLOCKS[block]:
                features[key] = _number(row.get(key), 0, 1)
        features["tempo"] = _number(row.get("tempo", row.get("bpm")), 1, 400)
        features["year"] = _year(row.get("release date") or row.get("release year") or row.get("year"))
        features["seconds"] = track.seconds
        features["popularity"] = _number(row.get("popularity"), 0, 100)
        features = {key: value for key, value in features.items() if value is not None}
        isrc = track.isrc.upper().replace("-", "")
        if re.fullmatch(r"[A-Z]{2}[A-Z0-9]{3}\d{7}", isrc):
            identity = f"isrc:{isrc}"
        elif track.uri:
            identity = "uri:" + track.uri
        else:
            parts = (track.title, *artists, track.album, str(track.seconds))
            identity = "metadata:" + "\x1f".join(part.casefold() for part in parts)
        previous = unique.get(identity)
        if previous is None or len(features) + bool(genres) > len(previous.features) + bool(previous.genres):
            unique[identity] = Recording(number, identity, track.title, artists, genres, features)
    return list(unique.values())


def summarize_library(tracks):
    """Compute counts, equal-fraction credits per recording, and per-track statistics."""
    artists, genres, decades, coverage = Counter(), Counter(), Counter(), Counter()
    values = {key: [] for key in ("seconds", "popularity", "tempo", "energy", "danceability", "valence", "acousticness")}
    for track in tracks:
        for key in ("artists", "genres"):
            labels = getattr(track, key)
            counter = artists if key == "artists" else genres
            if labels:
                for label in sorted(labels):
                    counter[label] += 1 / len(labels)
        features = track.features
        coverage.update(features.keys())
        if track.genres:
            coverage["genres"] += 1
        if "year" in features:
            decades[int(features["year"]) // 10 * 10] += 1
        for key in values.keys() & features.keys():
            values[key].append(features[key])

    def stats(series):
        return {"count": len(series), "mean": mean(series) if series else None,
                "median": median(series) if series else None}

    return {"tracks": len(tracks), "artists": artists.most_common(), "genres": genres.most_common(),
            "decades": dict(sorted(decades.items())), "coverage": dict(sorted(coverage.items())),
            "stats": {key: stats(series) for key, series in values.items()}}


def _genre_distance(left, right):
    return 1 - len(left & right) / len(left | right)


def rank_bridges(anchor_a, anchor_b, candidates, *, groups=None, min_coverage=.75,
                 max_distance=.6, local_fraction=.35, limit=10):
    """Rank tracks by closeness to both anchors, on features shared by all three tracks.

    Coverage is the fraction of comparable anchor evidence present in a candidate.
    It is metadata coverage. The score is a distance heuristic.
    """
    if anchor_a.id == anchor_b.id:
        raise ValueError("Choose two different recordings.")
    if not 0 < min_coverage <= 1 or not 0 <= max_distance <= 1 or not 0 < local_fraction <= 1 or limit < 1:
        raise ValueError("Check coverage, distance, and result limits.")
    selected = tuple(dict.fromkeys(WEIGHTS if groups is None else groups))
    if set(selected) - WEIGHTS.keys():
        raise ValueError("Unknown feature group.")
    expected = {
        group: [(feature, scale) for feature, scale in BLOCKS[group]
                if feature in anchor_a.features and feature in anchor_b.features]
        for group in selected if group != "genre"
    }
    expected = {group: fields for group, fields in expected.items() if fields}
    if "genre" in selected and anchor_a.genres and anchor_b.genres:
        expected["genre"] = []
    if len(expected) < 2:
        raise ValueError("Choose songs with at least two shared traits, such as duration and release year.")
    expected_weight = sum(WEIGHTS[group] for group in expected)
    results = []
    for track in candidates:
        if track.id in (anchor_a.id, anchor_b.id):
            continue
        from_a = from_b = weight_sum = 0.0
        differences = {}
        for group, fields in expected.items():
            weight = WEIGHTS[group]
            if group == "genre":
                if not track.genres:
                    continue
                da = _genre_distance(track.genres, anchor_a.genres)
                db = _genre_distance(track.genres, anchor_b.genres)
            else:
                shared = [(field, scale) for field, scale in fields if field in track.features]
                if not shared:
                    continue
                da, db = (mean(min(1, abs(track.features[field] - anchor.features[field]) / scale)
                               for field, scale in shared) for anchor in (anchor_a, anchor_b))
                weight *= len(shared) / len(fields)
            differences[group] = (da, db)
            from_a += weight * da
            from_b += weight * db
            weight_sum += weight
        if len(differences) < 2 or weight_sum / expected_weight < min_coverage:
            continue
        da, db = from_a / weight_sum, from_b / weight_sum
        coverage = weight_sum / expected_weight
        score = max(da, db) + 0.25 * abs(da - db) + 0.15 * (1 - coverage)
        results.append(Bridge(track, score, da, db, coverage, differences))
    # Local radii adapt to each anchor's distances. For short lists use the absolute
    # radius alone, since a small sample gives a poorly resolved percentile.
    cap_a = cap_b = max_distance
    if len(results) >= 12:
        position = math.ceil(local_fraction * len(results)) - 1
        cap_a = min(cap_a, sorted(item.from_a for item in results)[position])
        cap_b = min(cap_b, sorted(item.from_b for item in results)[position])
    results = [item for item in results if item.from_a <= cap_a and item.from_b <= cap_b]
    return sorted(results, key=lambda result: (result.score, -result.coverage, result.track.id))[:limit]
