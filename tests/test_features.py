"""Local Taste Finder tests using synthetic tracks."""

import unittest

from downloader.library import read_rows
from downloader.taste import rank_bridges, recordings, summarize_library


class TasteTests(unittest.TestCase):
    def test_mapped_sheet_deduplication_dates_and_fractional_credit(self):
        sheet = read_rows([("Song X", "People", "ISRC", "Release Date", "Duration (ms)", "Genres", "Energy"),
                           ("A", "Singer;Guest", "AA1234567890", 2020, 240000, "", "nan"),
                           ("A", "Singer;Guest", "AA1234567890", "3/14/2020", 240000, "pop;rock", .4),
                           ("B", "Singer", "", "1980-03-20", 120000, "pop", 2)])
        tracks = sheet.tracks(dict(sheet.suggested, title=0, artist=1))
        result = recordings(sheet, tracks)
        profile = summarize_library(result)
        self.assertEqual(profile["tracks"], 2)
        self.assertEqual(profile["decades"], {1980: 1, 2020: 1})
        self.assertEqual(profile["artists"], [("Singer", 1.5), ("Guest", .5)])
        self.assertEqual(profile["genres"], [("pop", 1.5), ("rock", .5)])
        self.assertEqual(profile["stats"]["seconds"]["median"], 180)
        self.assertEqual(profile["coverage"]["energy"], 1)
        self.assertEqual(result[0].row, 3)

    def test_bridge_excludes_anchors_and_missing_evidence(self):
        sheet = read_rows([("Title", "Artist", "Energy", "Tempo", "Year"),
                           ("A", "Solo", .2, 90, 2000), ("B", "Solo", .8, 130, 2020),
                           ("Middle", "Guest", .5, 110, 2010), ("Sparse", "Guest", .5, "", ""),
                           ("Far", "Guest", 1, 205, 1950)])
        tracks = recordings(sheet, sheet.tracks(sheet.suggested))
        results = rank_bridges(*tracks[:2], tracks)
        self.assertEqual([r.track.title for r in results], ["Middle"])
        self.assertEqual(results[0].coverage, 1)
        with self.assertRaises(ValueError):
            rank_bridges(tracks[0], tracks[0], tracks)
        with self.assertRaises(ValueError):
            rank_bridges(tracks[0], tracks[3], tracks)


if __name__ == "__main__":
    unittest.main()
