"""Exercise the desktop workflow with hidden windows and synthetic data."""

import os
import tkinter as tk
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from openpyxl import Workbook

from downloader.dialogs import ExportifyDialog, TasteDialog
from downloader.library import read_rows
from downloader.ui import App
from downloader.theme import configure_windows, pixels, taskbar_icon


class DialogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        configure_windows()

    @unittest.skipUnless(os.name == "nt", "Windows taskbar")
    def test_windows_scaling_and_icon(self):
        import ctypes
        user32 = ctypes.windll.user32
        self.assertTrue(user32.IsProcessDPIAware())
        self.assertAlmostEqual(pixels(self.root, 96), user32.GetDpiForSystem(), delta=1)
        self.assertTrue(taskbar_icon(user32.GetSystemMetrics(11)))

    def setUp(self):
        self.root = tk.Tk()
        self.root.withdraw()
        self.addCleanup(self.root.destroy)
        self.errors = []
        self.root.report_callback_exception = lambda kind, exc, tb: self.errors.append(exc)
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        env = patch.dict(os.environ, LOCALAPPDATA=folder.name)
        env.start()
        self.addCleanup(env.stop)
        self.app = App(self.root)

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def test_exportify_guide_and_csv(self):
        app = self.app
        self.assertEqual(app.exportify_button["state"], "normal")
        self.assertEqual(app.taste_button["state"], "normal")
        with patch("downloader.dialogs.webbrowser.open", return_value=True) as browser:
            guide = ExportifyDialog(app)
            browser.assert_not_called()
            guide.launch.invoke()
            browser.assert_called_once_with("https://exportify.net/")
            self.assertTrue(guide.dialog.winfo_exists())
        with TemporaryDirectory() as folder:
            path = Path(folder) / "Liked_Songs.csv"
            path.write_text("Track Name,Artist Name(s),Duration (ms)\nWave,Ada,200000\n", encoding="utf-8")
            with patch("downloader.dialogs.filedialog.askopenfilename", return_value=str(path)):
                guide.pick.invoke()
            self.assertEqual(app.file, path)
            self.assertEqual(app.tracks[0].seconds, 200)
            self.assertEqual(app.start_button["state"], "normal")
            self.assertFalse(app.running)

    def test_cancel_and_browser_failure_preserve_batch(self):
        self.app.set_sheet(read_rows([("Title", "Artist"), ("Old", "A")]))
        old = self.app.session_key
        guide = ExportifyDialog(self.app)
        with patch("downloader.dialogs.webbrowser.open", return_value=False):
            guide.launch.invoke()
        self.assertIn("https://exportify.net/", guide.status.get())
        with patch("downloader.dialogs.filedialog.askopenfilename", return_value=""):
            guide.pick.invoke()
        self.assertTrue(guide.dialog.winfo_exists())
        self.assertEqual(old, self.app.session_key)
        guide.dialog.destroy()

    def test_taste_opens_workbook(self):
        app = self.app
        with TemporaryDirectory() as folder:
            path = Path(folder) / "songs.xlsx"
            book = Workbook()
            book.active.append(["Title", "Artist", "Year", "Duration"])
            for i in range(3):
                book.active.append([f"Song {i}", "Other", 2000 + i, 180 + i])
            book.save(path)
            book.close()
            with patch("downloader.ui.filedialog.askopenfilename", return_value=str(path)):
                app.taste_button.invoke()
            self.root.update_idletasks()
            self.assertEqual(len(app.tracks), 3)
            self.assertTrue(any(isinstance(w, tk.Toplevel) for w in self.root.winfo_children()))

    def test_results_clear_when_pair_changes(self):
        songs = read_rows([("Title", "Artist", "Year", "Duration"),
                           ("First", "A", 2000, 200), ("Second", "B", 2005, 210),
                           ("Middle", "C", 2002, 205)])
        view = TasteDialog(self.app, songs, songs.tracks(songs.suggested), "example.csv")
        view.find_button.invoke()
        self.assertEqual(len(view.results.get_children()), 1)
        view.pickers[0].set("different")
        self.assertFalse(view.results.get_children())
        view.find_button.invoke()
        self.assertIn("dropdown", view.note.get())
        view.dialog.destroy()

    def test_steps_and_preferences(self):
        app = self.app
        self.assertEqual(app.step, 0)
        self.assertEqual(app.next_button["state"], "disabled")
        app.set_sheet(read_rows([("Title", "Artist"), ("First", "A")]))
        app.next_button.invoke()
        self.assertEqual(app.step, 1)
        app.quality_input.current(1)
        expected = app.quality.get()
        app.next_button.invoke()
        self.assertEqual(app.step, 2)
        self.assertTrue(app.right.grid_info())
        app.mode.set("Advanced")
        app.layout(True)
        self.assertTrue(all(group.grid_info() for group in app.groups))
        app.mode.set("Beginner")
        app.quality_input.current(0)
        app.restore_preferences()
        self.assertEqual(app.quality.get(), expected)
        self.assertEqual(app.mode.get(), "Advanced")

    def test_pause_resume_cancel_controls(self):
        app = self.app
        app.running = True
        app.controls()
        app.pause_button.invoke()
        self.assertTrue(app.paused.is_set())
        self.assertEqual(app.pause_button["text"], "Resume")
        app.pause_button.invoke()
        self.assertFalse(app.paused.is_set())
        app.pause_button.invoke()
        app.cancel_button.invoke()
        self.assertTrue(app.stop.is_set())
        self.assertFalse(app.paused.is_set())
