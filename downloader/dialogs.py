"""Import and discovery windows for the desktop app."""

import tkinter as tk
import webbrowser
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

from .jobs import Checkpoint

from .taste import rank_bridges, recordings, summarize_library
from .theme import BLACK, FONT, GREEN, LINE, MUTED, PANEL, style_title_bar, pixels, size_window


def window(app, title):
    dialog = tk.Toplevel(app.root, bg=BLACK, padx=20, pady=16)
    dialog.title(title)
    style_title_bar(dialog)
    dialog.transient(app.root)
    dialog.grab_set()
    dialog.bind("<Escape>", lambda _: dialog.destroy())
    return dialog


def table(parent, columns, height):
    frame = tk.Frame(parent, bg=PANEL)
    frame.pack(fill="both", expand=True, pady=8)
    tree = ttk.Treeview(frame, columns=tuple(columns), show="headings", height=height, selectmode="browse")
    for name, width in columns.items():
        tree.heading(name, text=name)
        tree.column(name, width=pixels(parent, width), minwidth=pixels(parent, 56), stretch=name in ("Track", "Artist", "Closest traits"))
    scroll = ttk.Scrollbar(frame, command=tree.yview)
    tree.configure(yscrollcommand=scroll.set)
    scroll.pack(side="right", fill="y")
    tree.pack(side="left", fill="both", expand=True)
    return tree


EXPORTIFY_URL = "https://exportify.net/"


class ExportifyDialog:
    def __init__(self, app):
        self.app = app
        self.dialog = dialog = window(app, "Exportify guide")
        app.label(dialog, "Bring your Spotify songs", 19, bold=True).pack(fill="x")
        app.label(dialog, "Exportify by Pavel Komarov  ·  Independent website  ·  exportify.net",
                  color=MUTED).pack(fill="x", pady=(2, 14))
        steps = app.block(dialog)
        steps.pack(fill="x")
        for number, (heading, detail) in enumerate((
            ("Open Exportify in your browser",
             "Choose Get Started. Sign in on Spotify’s page and review the permissions requested by Exportify."),
            ("Save your track list",
             "Find Liked Songs or a playlist. Click Export on that row and save the CSV. "
             "If you downloaded a ZIP, extract the CSV first."),
            ("Return to Song List Downloader",
             "Click Open exported CSV below and pick the file, usually in Downloads. "
             "Then choose Taste Finder or Search tracks."),
        ), 1):
            app.label(steps, f"{number}    {heading}", color=GREEN, bold=True).pack(fill="x")
            app.label(steps, detail, wraplength=465).pack(fill="x", pady=(3, 12 if number < 3 else 0))
        self.status = tk.StringVar(value="Already have your export? Open the CSV directly.")
        app.label(dialog, variable=self.status, color=MUTED, wraplength=500).pack(fill="x", pady=12)
        actions = tk.Frame(dialog, bg=BLACK)
        actions.pack(fill="x")
        self.launch = app.button(actions, "Open Exportify", self.browse, primary=True)
        self.launch.pack(side="left")
        self.pick = app.button(actions, "Open exported CSV", self.choose)
        self.pick.pack(side="left", padx=8)
        app.button(actions, "Close", dialog.destroy).pack(side="right")

    def browse(self):
        try:
            opened = webbrowser.open(EXPORTIFY_URL)
        except (webbrowser.Error, OSError):
            opened = False
        self.status.set("Return here once the CSV has downloaded." if opened else
                        "Could not open the browser. Visit https://exportify.net/ manually.")

    def choose(self):
        filename = filedialog.askopenfilename(parent=self.dialog, title="Open exported CSV",
                                              filetypes=[("CSV", "*.csv")])
        if filename:
            self.dialog.destroy()
            self.app.open_file(Path(filename))


def duration(seconds):
    if seconds is None:
        return "—"
    minutes, seconds = divmod(round(seconds), 60)
    return f"{minutes}:{seconds:02}"


class TasteDialog:
    def __init__(self, app, sheet, tracks, filename):
        self.app = app
        self.dialog = dialog = window(app, "Taste Finder  ·  " + filename)
        size_window(dialog, 935, 670, 760, 570)
        self.tracks = recordings(sheet, tracks)
        self.indexed = {track.row: track for track in tracks}
        summary = summarize_library(self.tracks)
        header = tk.Frame(dialog, bg=BLACK)
        header.pack(fill="x", pady=(0, 6))
        app.label(header, "Taste Finder", 19, bold=True).pack(side="left")
        app.button(header, "Close", dialog.destroy).pack(side="right")
        app.label(header, f"{len(self.tracks):,} unique recordings  ·  {len(summary['artists']):,} artists",
                  color=GREEN).pack(side="left", padx=16)
        charts = tk.Frame(dialog, bg=BLACK)
        charts.pack(fill="x")
        decades = sorted(summary["decades"].items(), key=lambda pair: -pair[1])
        self.chart(charts, 0, "Top artists", summary["artists"])
        self.chart(charts, 1, "Top genres", summary["genres"])
        self.chart(charts, 2, "Release decades", [(f"{year}s", count) for year, count in decades])
        stats = summary["stats"]
        details = []
        for key in ("seconds", "tempo", "energy", "danceability", "valence", "popularity"):
            value = stats[key]["median"]
            if value is None:
                continue
            if key == "seconds":
                details.append(duration(value) + " long")
            elif key == "tempo":
                details.append(f"{value:.0f} BPM")
            elif key == "popularity":
                details.append(f"popularity {value:.0f}/100")
            else:
                details.append(f"{key} {value:.0%}")
        app.label(dialog, "Medians   ·   " + "   ·   ".join(details) if details else
                  "Add duration, release dates, genres or audio features for more detail.",
                  color=MUTED, wraplength=820).pack(fill="x", pady=(7, 12))
        body = app.block(dialog)
        body.pack(fill="both", expand=True)
        app.label(body, "Find songs that connect two tracks", 14, bold=True).pack(fill="x")
        app.label(body, "Type a title or artist and open each list to narrow your choices. Results come from this file.",
                  color=MUTED, wraplength=640).pack(fill="x", pady=(0, 8))
        inputs = tk.Frame(body, bg=PANEL)
        inputs.pack(fill="x")
        self.lookup = {f"{track.title} — {', '.join(track.artists)}  ·  #{track.row}": track for track in self.tracks}
        self.pickers = [self.picker(inputs, i) for i in range(2)]
        self.find_button = app.button(inputs, "Find songs", self.find, primary=True, enabled=len(self.tracks) >= 3)
        self.find_button.pack(side="right")
        self.results = table(body, {"Track": 300, "Closest traits": 175, "Distance": 88, "Coverage": 92}, 4)
        self.note = tk.StringVar(value="Distance is lower for closer matches. Coverage measures comparable data."
                                 if len(self.tracks) >= 3 else "Load at least three unique recordings to find connections.")
        app.label(body, variable=self.note, color=MUTED, wraplength=670, size=9).pack(fill="x")
        self.results.bind("<<TreeviewSelect>>", self.describe)

    def chart(self, parent, index, title, pairs):
        parent.columnconfigure(index, weight=1, uniform="charts")
        card = tk.Frame(parent, bg=PANEL, padx=12, pady=8)
        card.grid(row=0, column=index, sticky="nsew", padx=(0 if not index else 8, 0))
        self.app.label(card, title, bold=True).pack(fill="x", pady=(0, 4))
        if not pairs:
            self.app.label(card, "No data in this file", color=MUTED).pack(fill="x")
        for name, value in pairs[:4]:
            line = tk.Frame(card, bg=PANEL)
            line.pack(fill="x")
            self.app.label(line, f"{value:,.1f}".removesuffix(".0"), 9, color=MUTED).pack(side="right")
            self.app.label(line, name, 9, width=12).pack(side="left", fill="x", expand=True)
            bar = tk.Frame(card, bg=LINE, height=3)
            bar.pack(fill="x", pady=(1, 3))
            tk.Frame(bar, bg=GREEN).place(relwidth=value / pairs[0][1], relheight=1)

    def picker(self, parent, index):
        text = tk.StringVar()
        box = ttk.Combobox(parent, width=18, font=(FONT, 10), height=12, textvariable=text)
        box.text = text

        def options():
            query = box.get().strip()
            choices = self.lookup if query in self.lookup else [
                label for label in self.lookup if query.casefold() in label.casefold()]
            box.configure(values=tuple(choices))

        box.configure(postcommand=options)
        box.pack(side="left", fill="x", expand=True, padx=(0, 8))
        if index < len(self.tracks):
            box.set(list(self.lookup)[index])
        box.bind("<Return>", lambda _: self.find())
        text.trace_add("write", lambda *_: self.clear_results())
        return box

    def clear_results(self):
        if self.results.get_children():
            self.results.delete(*self.results.get_children())
            self.note.set("Choose Find songs to compare the new pair.")

    def find(self):
        self.clear_results()
        anchors = [self.lookup.get(box.get()) for box in self.pickers]
        if None in anchors:
            self.note.set("Choose a recording from each dropdown after typing.")
            return
        try:
            matches = rank_bridges(*anchors, self.tracks)
        except ValueError as exc:
            self.note.set(str(exc))
            return
        self.matches = {str(item.track.row): item for item in matches}
        for key, item in self.matches.items():
            traits = sorted(item.differences, key=lambda name: max(item.differences[name]))
            self.results.insert("", "end", iid=key, values=(
                self.indexed[item.track.row].display, " · ".join(traits[:2]),
                f"{item.score:.3f}", f"{item.coverage:.0%}"))
        self.note.set("Lower distance is closer to both songs. Select a result to see the comparison." if matches else
                      "No close matches with enough data. Try a different pair or a file with more audio features.")

    def describe(self, _event):
        if self.results.selection():
            item = self.matches[self.results.selection()[0]]
            self.note.set(f"Distance to first {item.from_a:.3f}  ·  second {item.from_b:.3f}  ·  "
                          f"Compared {', '.join(item.differences)}  ·  Row {item.track.row}")


class VerificationDialog:
    """Keep completed likely matches separate from unresolved rows."""

    def __init__(self, app, rows):
        dialog = window(app, "Verify downloads")
        app.label(dialog, "Check these recordings", 17, bold=True).pack(fill="x")
        app.label(dialog, "These files were saved with small differences. Select a track to see why. "
                  "Check the file in your output folder before marking it verified.",
                  color=MUTED, wraplength=665).pack(fill="x", pady=6)
        tree = table(dialog, {"Track": 315, "Saved candidate": 330}, 8)
        for row, result in rows.items():
            tree.insert("", "end", iid=str(row), values=(app.indexed[row].display, result.selected.title))
        detail = tk.StringVar()
        app.label(dialog, variable=detail, color=MUTED, wraplength=650).pack(fill="x", pady=8)
        actions = tk.Frame(dialog, bg=BLACK)
        actions.pack(fill="x")

        def selected():
            return int(tree.selection()[0])

        def describe(_=None):
            if tree.selection():
                result = rows[selected()]
                detail.set(f"{result.selected.channel}  ·  {result.selected.evidence}\n{Path(result.file).name}")

        def confirm():
            if not tree.selection():
                return
            row = selected()
            try:
                app.results = Checkpoint(app.session_key).mark_verified({row: rows[row]})
            except (OSError, RuntimeError) as exc:
                messagebox.showerror("Cannot save verification", str(exc), parent=dialog)
                return
            tree.delete(str(row))
            app.refresh_results()
            remaining = tree.get_children()
            app.current.set(f"{len(remaining)} downloads left to verify." if remaining else "Verification complete.")
            if remaining:
                tree.selection_set(remaining[0])
                tree.see(remaining[0])
            else:
                dialog.destroy()

        tree.bind("<<TreeviewSelect>>", describe)
        tree.selection_set(tree.get_children()[0])
        describe()
        app.button(actions, "Open output folder", app.reveal_output).pack(side="left")
        app.button(actions, "Mark verified", confirm, primary=True).pack(side="right")
        app.button(actions, "Close", dialog.destroy).pack(side="right", padx=8)
