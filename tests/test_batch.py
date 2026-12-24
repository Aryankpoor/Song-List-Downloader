"""Offline checks for ranking, checkpoint upgrades and interrupted batches."""

import threading
import unittest
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch

from downloader.jobs import Cancelled, Checkpoint, Result, Service, run_batch
from downloader.library import Track, best_match, rank_candidates


TRACK = Track(2, "Signal Fire", "River", album="Night", seconds=200)
ENTRY = dict(id="12345678901", title="River - Signal Fire", channel="River", duration=200)


def rank(*changes):
    return rank_candidates(TRACK, [dict(ENTRY, **change) for change in changes])


class MatchTests(unittest.TestCase):
    def test_two_good_uploads_do_not_force_review(self):
        pair = rank({}, dict(id="12345678902", duration=201))
        self.assertEqual(best_match(pair).confidence, "strong")

    def test_strong_match_beats_near_match_even_if_score_is_lower(self):
        pair = rank(dict(channel="River - Topic", album="Night", duration=205), dict(id="12345678902"))
        self.assertEqual(best_match(pair).id, "12345678902")
        self.assertEqual(pair[1].confidence, "likely")

    def test_essential_matches_and_conflicts(self):
        for change in [dict(duration=205), dict(title="River - Signal Fires"),
                       dict(album="Another", channel="River - Topic")]:
            with self.subTest(change=change):
                self.assertEqual(best_match(rank(change)).confidence, "likely")
        for change in [dict(artist="Other"), dict(duration=245), dict(availability="private"),
                       dict(title="River - Signal Fire (Live)"), dict(title="River - Signal Fire Remix"),
                       dict(title="Other - Signal Fire", channel="Other"), dict(duration=None)]:
            with self.subTest(change=change):
                self.assertIsNone(best_match(rank(change)))

    def test_upgrade_cached_tie_and_leave_queue_untouched(self):
        old = replace(rank({})[0], confidence="legacy")
        review = Result("Review match", candidates=[old, old])
        queued = replace(review, preferred=old)
        state = {2: review, 3: queued}
        service = Mock()
        run_batch([TRACK, replace(TRACK, row=3)], Path("."), "", Mock(), state,
                  Mock(), threading.Event(), service=service, search_only=True)
        self.assertEqual(state[2].status, "Matched")
        self.assertEqual(state[3], queued)
        service.search.assert_not_called()

    def test_persist_likely_and_verify(self):
        with TemporaryDirectory() as folder:
            checkpoint = Checkpoint("test", Path(folder))
            candidate = rank(dict(duration=205))[0]
            service = Mock()
            service.search.return_value = [candidate]
            service.download.return_value = Path(folder) / "synthetic.file"
            run_batch([TRACK], Path(folder), "", checkpoint, {}, Mock(), threading.Event(), service=service)
            saved = checkpoint.load()
            self.assertEqual(saved[2].status, "Downloaded")
            self.assertEqual(saved[2].selected.confidence, "likely")
            self.assertFalse(saved[2].verified)
            checkpoint.mark_verified(saved)
            self.assertTrue(checkpoint.load()[2].verified)

    def test_mid_transfer_resume_and_cancel(self):
        for cancel in (True, False):
            with self.subTest(cancel=cancel), TemporaryDirectory() as folder:
                stop, paused, waiting = threading.Event(), threading.Event(), threading.Event()
                service = Service(stop, paused, waiting.set)
                completed = []

                def transfer(track, candidate, destination, quality, progress):
                    paused.set()
                    service.check()
                    completed.append(track.row)
                    return Path(folder) / "synthetic.file"

                candidate = rank({})[0]
                state = {2: Result("Matched", selected=candidate)}
                errors = []

                def worker():
                    try:
                        run_batch([TRACK], Path(folder), "", Mock(), state, Mock(), stop,
                                  {2: candidate}, service)
                    except Cancelled:
                        errors.append("cancelled")

                with patch.object(service, "download", side_effect=transfer):
                    thread = threading.Thread(target=worker, daemon=True)
                    thread.start()
                    self.assertTrue(waiting.wait(2))
                    self.assertFalse(completed)
                    if cancel:
                        stop.set()
                    paused.clear()
                    thread.join(2)
                    self.assertFalse(thread.is_alive())
                    self.assertEqual(completed, [] if cancel else [2])
                    self.assertEqual(errors, ["cancelled"] if cancel else [])
                    self.assertEqual(state[2].status, "Matched" if cancel else "Downloaded")
