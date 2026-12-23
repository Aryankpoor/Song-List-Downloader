"""Desktop window for importing, matching, and reviewing a track batch."""

import os
import queue
import sys
import threading
import time
import tkinter as tk
import webbrowser
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

from .jobs import QUALITY, Cancelled, Checkpoint, Result, job_key, queued_candidates, run_batch, short_error, estimate_storage
from .library import FIELDS, read_sheet, sheet_names


BLACK = "#101010"
PANEL = "#191919"
FIELD = "#242424"
LINE = "#323232"
TEXT = "#F3F4F3"
MUTED = "#A7ADA8"
GREEN = "#36DF81"
GREEN_HOVER = "#69EFA2"
SELECTION = "#254533"
FONT = "Segoe UI"


class App:
    def __init__(self, root):
        self.root = root
        self.root.title("Spotify Song Downloader")
        self.root.geometry("1130x715")
        self.root.minsize(950, 650)
        self.root.configure(bg=BLACK)
        self.root.protocol("WM_DELETE_WINDOW", self.close)
        self.file = None
        self.sheet = None
        self.mapping = {}
        self.tracks = []
        self.indexed = {}
        self.results = {}
        self.session_key = None
        self.candidates = []
        self.running = False
        self.closing = False
        self.stop = threading.Event()
        self.events = queue.Queue()
        self.tab = tk.StringVar()
        self.quality = tk.StringVar(value=next(iter(QUALITY)))
        self.file_text = tk.StringVar(value="CSV or Excel (.xlsx)")
        self.folder = Path.home() / "Music" / "Downloaded-list"
        self.folder_text = tk.StringVar(value=str(self.folder))
        self.status = tk.StringVar(value="Ready to import")
        self.current = tk.StringVar(value="Choose a spreadsheet to start a batch.")
        self.counts = tk.StringVar(value="0 tracks loaded")
        self.results_count = tk.StringVar(value="0 tracks need attention")
        self.filter = tk.StringVar()
        self.setup_styles()
        self.build()
        self.filter.trace_add("write", lambda *_: self.refresh_results())
        self.root.after(80, self.pump)

    def setup_styles(self):
        style = ttk.Style(self.root)
        style.theme_use("clam")
        style.configure("TCombobox", fieldbackground=FIELD, background=FIELD, foreground=TEXT,
                        bordercolor=LINE, lightcolor=FIELD, darkcolor=FIELD, arrowcolor=TEXT, padding=6)
        style.map("TCombobox", fieldbackground=[("readonly", FIELD)], foreground=[("readonly", TEXT)],
                  selectbackground=[("readonly", FIELD)], selectforeground=[("readonly", TEXT)])
        style.configure("Green.Horizontal.TProgressbar", troughcolor=FIELD, background=GREEN,
                        bordercolor=FIELD, lightcolor=GREEN, darkcolor=GREEN, thickness=6)
        style.configure("Treeview", background=PANEL, fieldbackground=PANEL, foreground=TEXT,
                        bordercolor=LINE, lightcolor=LINE, darkcolor=LINE, rowheight=33, font=(FONT, 10))
        style.map("Treeview", background=[("selected", SELECTION)], foreground=[("selected", TEXT)])
        style.configure("Treeview.Heading", background=FIELD, foreground=TEXT, bordercolor=LINE,
                        lightcolor=LINE, darkcolor=LINE, font=(FONT, 9, "bold"), padding=(7, 7))
        style.map("Treeview.Heading", background=[("active", LINE)])
        style.configure("Vertical.TScrollbar", background=LINE, troughcolor=PANEL, bordercolor=PANEL,
                        lightcolor=LINE, darkcolor=LINE, arrowcolor=MUTED)
        self.root.option_add("*TCombobox*Listbox.background", FIELD)
        self.root.option_add("*TCombobox*Listbox.foreground", TEXT)
        self.root.option_add("*TCombobox*Listbox.selectBackground", SELECTION)

    def label(self, parent, text="", size=10, *, color=TEXT, bold=False, variable=None, **kwargs):
        options = {"textvariable": variable} if variable else {"text": text}
        return tk.Label(parent, **options, bg=parent.cget("bg"), fg=color, anchor="w", justify="left",
                        font=(FONT, size, "bold" if bold else "normal"), **kwargs)

    def button(self, parent, text, command, *, primary=False, enabled=True):
        color, ink = (GREEN, BLACK) if primary else (FIELD, TEXT)
        button = tk.Button(parent, text=text, command=command, bg=color, fg=ink,
                           activebackground=GREEN_HOVER if primary else LINE, activeforeground=ink,
                           disabledforeground=MUTED, relief="flat", bd=0, highlightthickness=0,
                           padx=13, pady=7, cursor="hand2", font=(FONT, 10, "bold"))
        button.configure(state="normal" if enabled else "disabled")
        return button

    def block(self, parent):
        return tk.Frame(parent, bg=PANEL, highlightbackground=LINE, highlightthickness=1, padx=20, pady=16)

    def build(self):
        page = tk.Frame(self.root, bg=BLACK, padx=28, pady=20)
        page.pack(fill="both", expand=True)
        header = tk.Frame(page, bg=BLACK)
        header.pack(fill="x", pady=(0, 16))
        tk.Frame(header, bg=GREEN, width=5, height=36).pack(side="left", padx=(0, 12))
        self.label(header, "Spotify Song Downloader", 25, bold=True).pack(side="left")
        self.label(header, variable=self.counts, color=MUTED).pack(side="right", padx=(12, 0))

        body = tk.Frame(page, bg=BLACK)
        body.pack(fill="both", expand=True)
        body.columnconfigure(1, weight=1)
        body.rowconfigure(0, weight=1)
        settings = self.block(body)
        settings.grid(row=0, column=0, sticky="ns", padx=(0, 14))
        settings.columnconfigure(0, minsize=263, weight=1)
        self.label(settings, "Batch setup", 16, bold=True).grid(sticky="w", pady=(0, 12))
        self.label(settings, "Spreadsheet", bold=True).grid(sticky="w")
        self.label(settings, variable=self.file_text, color=MUTED, wraplength=260).grid(sticky="w", pady=(3, 7))
        file_actions = tk.Frame(settings, bg=PANEL)
        file_actions.grid(sticky="w", pady=(0, 11))
        self.file_button = self.button(file_actions, "Open file", self.choose_file)
        self.file_button.pack(side="left")
        self.map_button = self.button(file_actions, "Map columns", self.map_columns, enabled=False)
        self.map_button.pack(side="left", padx=(8, 0))
        self.tabs = ttk.Combobox(settings, textvariable=self.tab, state="readonly", font=(FONT, 10), width=28)
        self.tabs.grid(sticky="ew", pady=(0, 10))
        self.tabs.grid_remove()
        self.tabs.bind("<<ComboboxSelected>>", lambda _: self.load_tab())

        self.label(settings, "Audio quality", bold=True).grid(sticky="w", pady=(6, 4))
        self.quality_input = ttk.Combobox(settings, textvariable=self.quality, values=tuple(QUALITY),
                                          state="readonly", font=(FONT, 10), width=28)
        self.quality_input.grid(sticky="ew", pady=(0, 16))
        self.quality_input.bind("<<ComboboxSelected>>", lambda _: self.load_checkpoint())
        self.label(settings, "Save audio to", bold=True).grid(sticky="w")
        self.label(settings, variable=self.folder_text, color=MUTED, wraplength=260).grid(sticky="w", pady=(3, 7))
        self.folder_button = self.button(settings, "Choose folder", self.choose_folder)
        self.folder_button.grid(sticky="w", pady=(0, 16))
        tk.Frame(settings, bg=LINE, height=1).grid(sticky="ew", pady=(0, 12))
        self.label(settings, "Download tracks you’re authorized to save.", 9, color=MUTED,
                   wraplength=250).grid(sticky="w", pady=(0, 10))
        batch_actions = tk.Frame(settings, bg=PANEL)
        batch_actions.grid(sticky="ew")
        self.start_button = self.button(batch_actions, "Search tracks", self.start, primary=True, enabled=False)
        self.start_button.pack(side="left", fill="x", expand=True)
        self.pause_button = self.button(batch_actions, "Pause", self.pause, enabled=False)
        self.pause_button.pack(side="left", padx=(8, 0))
        self.matches_button = self.button(settings, "Review matches (0)", self.review_matches, enabled=False)
        self.matches_button.grid(sticky="ew", pady=(8, 0))

        right = tk.Frame(body, bg=BLACK)
        right.grid(row=0, column=1, sticky="nsew")
        progress = self.block(right)
        progress.pack(fill="x", pady=(0, 13))
        self.label(progress, variable=self.status, size=15, bold=True).pack(fill="x")
        self.label(progress, variable=self.current, color=MUTED, width=65).pack(fill="x", pady=(4, 10))
        self.batch_bar = ttk.Progressbar(progress, style="Green.Horizontal.TProgressbar", maximum=100)
        self.batch_bar.pack(fill="x")
        self.file_bar = ttk.Progressbar(progress, style="Green.Horizontal.TProgressbar", maximum=100)
        self.file_bar.pack(fill="x", pady=(6, 1))
        self.file_bar.pack_forget()

        review = self.block(right)
        review.pack(fill="both", expand=True)
        review.rowconfigure(2, weight=1)
        review.columnconfigure(0, weight=1)
        review_top = tk.Frame(review, bg=PANEL)
        review_top.grid(row=0, column=0, sticky="ew", pady=(0, 8))
        self.label(review_top, "Needs attention", 16, bold=True).pack(side="left")
        self.label(review_top, variable=self.results_count, color=MUTED).pack(side="right", padx=(8, 0))
        search_group = tk.Frame(review, bg=PANEL)
        search_group.grid(row=1, column=0, sticky="ew", pady=(0, 8))
        self.label(search_group, "Filter tracks", color=MUTED).pack(side="left", padx=(0, 10))
        search = tk.Entry(search_group, textvariable=self.filter, bg=FIELD, fg=TEXT, insertbackground=TEXT,
                          relief="flat", font=(FONT, 10), width=20)
        search.pack(side="left", fill="x", expand=True, ipady=5)

        table = tk.Frame(review, bg=PANEL)
        table.grid(row=2, column=0, sticky="nsew")
        self.table = ttk.Treeview(table, columns=("track", "status"), show="headings", selectmode="browse", height=6)
        self.table.heading("track", text="Track")
        self.table.heading("status", text="Status")
        self.table.column("track", minwidth=180, width=345)
        self.table.column("status", minwidth=105, width=130, stretch=False)
        scrollbar = ttk.Scrollbar(table, command=self.table.yview)
        self.table.configure(yscrollcommand=scrollbar.set)
        scrollbar.pack(side="right", fill="y")
        self.table.pack(side="left", fill="both", expand=True)
        self.table.bind("<<TreeviewSelect>>", lambda _: self.show_selected())
        self.detail = self.label(review, "Unresolved tracks will appear here.", color=MUTED, wraplength=535)
        self.detail.grid(row=3, column=0, sticky="ew", pady=(7, 3))

        self.candidate_box = ttk.Combobox(review, state="disabled", font=(FONT, 10), width=44)
        self.candidate_box.grid(row=4, column=0, sticky="ew", pady=(2, 5))
        self.candidate_box.bind("<<ComboboxSelected>>", lambda _: self.candidate_changed())
        self.evidence = self.label(review, "", size=9, color=MUTED, wraplength=535)
        self.evidence.grid(row=5, column=0, sticky="ew", pady=(0, 4))
        actions = tk.Frame(review, bg=PANEL)
        actions.grid(row=6, column=0, sticky="ew")
        self.preview_button = self.button(actions, "Open candidate", self.preview, enabled=False)
        self.preview_button.pack(side="left")
        self.prefer_button = self.button(actions, "Save choice", self.toggle_preference, enabled=False)
        self.prefer_button.pack(side="left", padx=(6, 0))
        self.use_button = self.button(actions, "Download now", self.use_candidate, enabled=False)
        self.use_button.pack(side="left", padx=(6, 0))
        self.retry_button = self.button(actions, "Retry row", self.retry, enabled=False)
        self.retry_button.pack(side="left", padx=(6, 0))
        queue_actions = tk.Frame(review, bg=PANEL)
        queue_actions.grid(row=7, column=0, sticky="ew", pady=(8, 0))
        self.queue_button = self.button(queue_actions, "Download queued (0)", self.download_queued,
                                        primary=True, enabled=False)
        self.queue_button.pack(side="left")
        self.reveal_button = self.button(queue_actions, "Open output folder", self.reveal_output)
        self.reveal_button.pack(side="right", padx=(6, 0))

    def choose_file(self):
        filename = filedialog.askopenfilename(parent=self.root, filetypes=[("Track spreadsheets", "*.csv *.xlsx"),
                                                                           ("CSV", "*.csv"), ("Excel", "*.xlsx")])
        if filename:
            self.open_file(Path(filename))

    def open_file(self, path):
        try:
            names = sheet_names(path)
            first_tab = names[0] if names else None
            for name in names or [None]:
                try:
                    sheet = read_sheet(path, name)
                    first_tab = name
                    break
                except ValueError:
                    if name == (names[-1] if names else None):
                        raise
        except Exception as exc:
            messagebox.showerror("Could not open spreadsheet", short_error(exc), parent=self.root)
            return
        self.file = path
        self.file_text.set(path.name)
        self.tabs.configure(values=names)
        self.tab.set(first_tab or "")
        if len(names) > 1:
            self.tabs.grid()
        else:
            self.tabs.grid_remove()
        self.set_sheet(sheet)

    def load_tab(self):
        try:
            sheet = read_sheet(self.file, self.tab.get())
        except Exception as exc:
            self.sheet = None
            self.tracks = []
            self.load_checkpoint()
            messagebox.showerror("Could not open worksheet", short_error(exc), parent=self.root)
            return
        self.set_sheet(sheet)

    def set_sheet(self, sheet):
        self.sheet = sheet
        self.mapping = dict(sheet.suggested)
        self.apply_mapping()
        if not {"title", "artist"} <= self.mapping.keys():
            self.map_columns()

    def apply_mapping(self):
        self.tracks = self.sheet.tracks(self.mapping) if {"title", "artist"} <= self.mapping.keys() else []
        self.load_checkpoint()

    def map_columns(self):
        if not self.sheet:
            return
        dialog = tk.Toplevel(self.root, bg=PANEL, padx=20, pady=17)
        dialog.title("Map spreadsheet columns")
        dialog.transient(self.root)
        dialog.grab_set()
        options = ["None"] + [f"{index}. {name}" for index, name in enumerate(self.sheet.headers, 1)]
        selectors = {}
        for row, field in enumerate(FIELDS):
            self.label(dialog, field.capitalize(), bold=field in {"title", "artist"}).grid(row=row, column=0, sticky="w", padx=(0, 14))
            selector = ttk.Combobox(dialog, values=options, state="readonly", width=37)
            selector.current(self.mapping.get(field, -1) + 1)
            selector.grid(row=row, column=1, sticky="ew", pady=3)
            selectors[field] = selector

        def save():
            mapping = {field: selector.current() - 1 for field, selector in selectors.items() if selector.current() > 0}
            if not {"title", "artist"} <= mapping.keys() or mapping["title"] == mapping["artist"]:
                messagebox.showinfo("Choose columns", "Select separate title and artist columns.", parent=dialog)
                return
            self.mapping = mapping
            self.apply_mapping()
            dialog.destroy()

        self.button(dialog, "Apply columns", save, primary=True).grid(row=len(FIELDS), column=1, sticky="e", pady=(10, 0))

    def choose_folder(self):
        folder = filedialog.askdirectory(parent=self.root, initialdir=str(self.folder if self.folder.is_dir() else Path.home()))
        if folder:
            self.folder = Path(folder)
            self.folder_text.set(folder)
            self.load_checkpoint()

    def load_checkpoint(self):
        self.indexed = {track.row: track for track in self.tracks}
        self.session_key = job_key(self.tracks, self.folder, self.quality.get()) if self.tracks else None
        self.results = Checkpoint(self.session_key).load() if self.session_key else {}
        self.batch_bar["value"] = 0
        if self.tracks:
            self.status.set("Ready to resume" if self.results else "Ready to search")
            self.current.set("Search for matches or review saved matches before downloading.")
        elif self.file:
            self.status.set("Check spreadsheet columns")
            self.current.set("Choose the worksheet and map its track title and artist columns.")
        self.refresh_results()
        self.controls()

    def matched_tracks(self):
        return {row: result for row, result in self.results.items()
                if row in self.indexed and not result.preferred and result.selected
                and (result.status == "Matched" or
                     (result.status == "Downloaded" and not Path(result.file).is_file()))}

    def review_matches(self):
        matches = self.matched_tracks()
        if self.running or not matches:
            return
        dialog = tk.Toplevel(self.root, bg=PANEL, padx=16, pady=14)
        dialog.title("Select matched tracks")
        style_title_bar(dialog)
        dialog.transient(self.root)
        dialog.geometry("760x470")
        dialog.minsize(570, 360)
        dialog.grab_set()
        dialog.grid_columnconfigure(0, weight=1)
        dialog.grid_rowconfigure(1, weight=1)

        options = tk.Frame(dialog, bg=PANEL)
        options.grid(row=0, column=0, sticky="ew", pady=(0, 8))
        self.label(options, "Audio quality", bold=True).pack(side="left", padx=(0, 8))
        quality = tk.StringVar(value=self.quality.get())
        picker = ttk.Combobox(options, textvariable=quality, values=tuple(QUALITY), state="readonly", width=23)
        picker.pack(side="left")
        table_frame = tk.Frame(dialog, bg=PANEL)
        table_frame.grid(row=1, column=0, sticky="nsew")
        table = ttk.Treeview(table_frame, columns=("choose", "track", "candidate"), show="headings")
        for column, title in (("choose", "Select"), ("track", "Track"), ("candidate", "Matched video")):
            table.heading(column, text=title)
        table.column("choose", width=65, stretch=False, anchor="center")
        table.column("track", width=260)
        table.column("candidate", width=310)
        scroll = ttk.Scrollbar(table_frame, command=table.yview)
        table.configure(yscrollcommand=scroll.set)
        scroll.pack(side="right", fill="y")
        table.pack(side="left", fill="both", expand=True)

        chosen = set(matches)
        for row, result in matches.items():
            table.insert("", "end", iid=str(row), values=("☑", self.indexed[row].display, result.selected.title))
        summary = tk.StringVar()
        self.label(dialog, variable=summary, color=MUTED).grid(row=2, column=0, sticky="w", pady=8)
        actions = tk.Frame(dialog, bg=PANEL)
        actions.grid(row=3, column=0, sticky="ew")

        def refresh():
            durations = [matches[row].selected.seconds or self.indexed[row].seconds for row in chosen]
            size, unknown = estimate_storage(durations, quality.get())
            description = f"{len(chosen):,} selected"
            if chosen and size is None:
                description += " · Source size unavailable before download"
            elif chosen and unknown == len(chosen):
                description += " · Size unavailable (unknown durations)"
            elif chosen:
                description += f" · ~{size:,.1f} MB of finished audio"
                if unknown:
                    description += f" · excludes {unknown:,} with unknown duration"
            summary.set(description)
            download.configure(state="normal" if chosen else "disabled")

        def select_all(select):
            chosen.clear()
            if select:
                chosen.update(matches)
            for row in matches:
                table.set(str(row), "choose", "☑" if select else "☐")
            refresh()

        def toggle(item):
            if not item:
                return
            row = int(item)
            if row in chosen:
                chosen.remove(row)
            else:
                chosen.add(row)
            table.set(item, "choose", "☑" if row in chosen else "☐")
            refresh()

        def begin():
            if not chosen:
                return
            new_quality = quality.get()
            if new_quality != self.quality.get():
                state = Checkpoint(job_key(self.tracks, self.folder, new_quality))
                try:
                    with state.lock():
                        saved = state.load()
                        for row, result in matches.items():
                            if row not in saved:
                                saved[row] = Result("Matched", candidates=result.candidates, selected=result.selected)
                        state.save(saved)
                except (OSError, RuntimeError) as exc:
                    messagebox.showerror("Could not change quality", short_error(exc), parent=dialog)
                    return
                self.quality.set(new_quality)
                self.load_checkpoint()
            dialog.destroy()
            self.start({row: matches[row].selected for row in matches if row in chosen})

        self.button(actions, "Select all", lambda: select_all(True)).pack(side="left")
        self.button(actions, "Clear selection", lambda: select_all(False)).pack(side="left", padx=6)
        download = self.button(actions, "Download selected", begin, primary=True)
        download.pack(side="right")
        self.button(actions, "Close", dialog.destroy).pack(side="right", padx=6)
        table.bind("<ButtonRelease-1>", lambda event: toggle(table.identify_row(event.y))
                   if table.identify_column(event.x) == "#1" else None)
        table.bind("<space>", lambda _: toggle(table.focus()))
        picker.bind("<<ComboboxSelected>>", lambda _: refresh())
        refresh()

    def attention(self):
        return {row: result for row, result in self.results.items() if result.status not in {"Downloaded", "Matched"}}

    def refresh_results(self):
        selected = self.selected_row()
        scroll = self.table.yview()[0]
        existing = self.table.get_children()
        if existing:
            self.table.delete(*existing)
        query = self.filter.get().strip().casefold()
        attention = self.attention()
        for row, result in sorted(attention.items()):
            if row not in self.indexed:
                continue
            track = self.indexed[row]
            status = result.status
            if result.preferred:
                status = "Failed · Queued" if status == "Download failed" else "Queued"
            if query in f"{track.display} {status} {result.status} {result.reason}".casefold():
                self.table.insert("", "end", iid=str(row), values=(track.display, status))
        self.table.yview_moveto(scroll)
        if selected and self.table.exists(str(selected)):
            self.table.selection_set(str(selected))
        downloaded = sum(result.status == "Downloaded" for result in self.results.values())
        count = len(self.tracks)
        summary = f"{count:,} {'track' if count == 1 else 'tracks'} loaded"
        if downloaded:
            summary += f" · {downloaded:,} downloaded"
        self.counts.set(summary)
        self.results_count.set(f"{len(attention):,} need attention")
        self.show_selected()

    def selected_row(self):
        selection = self.table.selection()
        return int(selection[0]) if selection else None

    def show_selected(self):
        row = self.selected_row()
        result = self.results.get(row)
        self.candidates = list(result.candidates) if result else []
        if result:
            self.detail.configure(text=f"Row {row} · {result.reason}")
        else:
            label = "Select a track to review its details." if self.attention() else "Unresolved tracks will appear here."
            self.detail.configure(text=label)
        self.candidate_box.configure(values=[f"{item.title}  ·  {item.channel}" for item in self.candidates],
                                     state="readonly" if self.candidates else "disabled")
        if self.candidates:
            preferred = result.preferred
            index = next((i for i, candidate in enumerate(self.candidates) if candidate == preferred), 0)
            self.candidate_box.current(index)
        else:
            self.candidate_box.set("")
        self.candidate_changed()

    def candidate_changed(self):
        candidate = self.current_candidate()
        result = self.results.get(self.selected_row())
        saved = bool(candidate and result and candidate == result.preferred)
        self.evidence.configure(text=("Saved choice · " if saved else "") + (candidate.evidence if candidate else ""))
        self.prefer_button.configure(text="Remove choice" if saved else "Save choice")
        self.controls()

    def controls(self):
        idle = not self.running
        for button in (self.file_button, self.folder_button):
            button.configure(state="normal" if idle else "disabled")
        for field in (self.quality_input, self.tabs):
            field.configure(state="readonly" if idle else "disabled")
        self.map_button.configure(state="normal" if idle and self.sheet else "disabled")
        self.start_button.configure(state="normal" if idle and self.tracks else "disabled",
                                    text="Continue search" if self.results else "Search tracks")
        matched = len(self.matched_tracks())
        self.matches_button.configure(state="normal" if idle and matched else "disabled",
                                      text=f"Review matches ({matched:,})")
        self.pause_button.configure(state="normal" if self.running and not self.stop.is_set() else "disabled")
        candidate = self.current_candidate()
        candidate_state = "normal" if idle and candidate else "disabled"
        self.preview_button.configure(state="normal" if candidate else "disabled")
        self.prefer_button.configure(state=candidate_state)
        self.use_button.configure(state=candidate_state)
        self.retry_button.configure(state="normal" if idle and self.selected_row() else "disabled")
        count = len(queued_candidates(self.results))
        self.queue_button.configure(state="normal" if idle and count else "disabled",
                                    text=f"Download queued ({count:,})")

    def current_candidate(self):
        index = self.candidate_box.current()
        return self.candidates[index] if 0 <= index < len(self.candidates) else None

    def preview(self):
        candidate = self.current_candidate()
        if candidate:
            webbrowser.open(candidate.url)

    def toggle_preference(self):
        row, candidate = self.selected_row(), self.current_candidate()
        if self.running or row is None or candidate is None:
            return
        preferred = None if candidate == self.results[row].preferred else candidate
        try:
            self.results = Checkpoint(self.session_key).set_preferred(row, preferred)
        except (OSError, RuntimeError, ValueError) as exc:
            messagebox.showerror("Could not save choice", short_error(exc), parent=self.root)
            return
        self.refresh_results()

    def download_queued(self):
        self.start(queued_only=True)

    def use_candidate(self):
        row, candidate = self.selected_row(), self.current_candidate()
        if row is not None and candidate:
            self.start({row: candidate})

    def retry(self):
        row = self.selected_row()
        if row is not None:
            result = self.results[row]
            candidate = result.preferred or result.selected
            self.start({row: candidate}, search_only=candidate is None)

    def reveal_output(self):
        if self.folder.is_dir():
            os.startfile(str(self.folder))
        else:
            messagebox.showinfo("Output folder", "The app creates the folder when a download starts.", parent=self.root)

    def start(self, retry=None, *, queued_only=False, search_only=None):
        if self.running or not self.tracks:
            return
        if search_only is None:
            search_only = retry is None and not queued_only
        self.running = True
        self.stop.clear()
        self.controls()
        state = Checkpoint(self.session_key)
        tracks, folder, quality = list(self.tracks), self.folder, self.quality.get()
        previous = dict(self.results)

        def worker():
            last_download = 0.0

            def emit(kind, value):
                nonlocal last_download
                if kind == "progress" and value[-1].startswith("Receiving audio"):
                    now = time.monotonic()
                    if now - last_download < 0.10:
                        return
                    last_download = now
                self.events.put((kind, value))

            try:
                with state.lock():
                    latest = state.load()
                    if latest != previous:
                        emit("loaded", latest)
                    requests = queued_candidates(latest) if queued_only else retry
                    run_batch(tracks, folder, quality, state, latest, emit, self.stop, requests,
                              search_only=search_only)
            except Cancelled:
                emit("finished", "Paused")
            except Exception as exc:
                emit("error", short_error(exc))
            else:
                emit("finished", "Search complete" if search_only else "Batch complete")

        threading.Thread(target=worker, name="downloader-batch", daemon=True).start()

    def pause(self):
        self.stop.set()
        self.status.set("Pausing…")
        self.controls()

    def close(self):
        if self.running:
            self.closing = True
            self.pause()
        else:
            self.root.destroy()

    def pump(self):
        dirty = False
        for _ in range(240):
            try:
                kind, value = self.events.get_nowait()
            except queue.Empty:
                break
            if kind == "result":
                row, result = value
                self.results[row] = result
                dirty = True
            elif kind == "loaded":
                self.results = value
                dirty = True
            elif kind == "progress" and not self.stop.is_set():
                stage, number, total, track, fraction, detail = value
                self.status.set(f"{stage} · {number:,} / {total:,}")
                self.current.set(f"{track} · {detail}" if detail else track)
                self.batch_bar["value"] = ((number - 1) + (fraction or 0)) / total * 100
                if stage == "Downloading":
                    if not self.file_bar.winfo_manager():
                        self.file_bar.pack(fill="x", pady=(6, 1))
                    self.file_bar["value"] = (fraction or 0) * 100
            elif kind in {"error", "finished"}:
                self.running = False
                self.file_bar.pack_forget()
                if self.closing:
                    self.root.destroy()
                    return
                self.status.set(value if kind == "finished" else "Batch stopped")
                if kind == "finished" and value == "Search complete":
                    self.batch_bar["value"] = 100
                    count = len(self.matched_tracks())
                    self.current.set(f"{count:,} matches ready to review." if count else
                                     "Review any unresolved tracks under Needs attention.")
                    if count:
                        self.root.after_idle(self.review_matches)
                elif kind == "finished" and value == "Batch complete":
                    self.batch_bar["value"] = 100
                    remaining = len(self.matched_tracks())
                    if remaining:
                        self.current.set(f"{remaining:,} matches remain. Use Review matches to choose more tracks.")
                    elif any(row not in self.results for row in self.indexed):
                        self.current.set("Some tracks still need a search. Use Continue search to find more matches.")
                    elif self.attention():
                        self.current.set(f"{len(self.attention()):,} tracks need attention. Select a row to see why.")
                    else:
                        self.current.set("All tracks in this batch are downloaded.")
                elif kind == "finished":
                    self.current.set("Progress saved. Use Review matches or Download queued to continue.")
                else:
                    self.current.set(value)
                dirty = True
        if dirty:
            self.refresh_results()
        self.root.after(80, self.pump)


def style_title_bar(window):
    if os.name != "nt":
        return

    import ctypes
    from ctypes import wintypes

    # A transparent icon prevents Windows from showing Tk's default feather.
    window.caption_icon = tk.PhotoImage(master=window, width=32, height=32)
    window.iconphoto(False, window.caption_icon)

    def apply():
        if not window.winfo_exists():
            return

        get_ancestor = ctypes.windll.user32.GetAncestor
        get_ancestor.argtypes = [wintypes.HWND, wintypes.UINT]
        get_ancestor.restype = wintypes.HWND
        hwnd = get_ancestor(window.winfo_id(), 2)

        set_attribute = ctypes.windll.dwmapi.DwmSetWindowAttribute
        set_attribute.argtypes = [
            wintypes.HWND, wintypes.DWORD, ctypes.c_void_p, wintypes.DWORD
        ]
        for attribute, value in (
            (20, wintypes.BOOL(True)),       # Dark mode
            (35, wintypes.DWORD(0x000000)),  # Black title bar
            (36, wintypes.DWORD(0xF3F4F3)),  # Light title text
        ):
            set_attribute(hwnd, attribute, ctypes.byref(value), ctypes.sizeof(value))

        refresh = ctypes.windll.user32.SetWindowPos
        refresh.argtypes = [wintypes.HWND, wintypes.HWND, *([ctypes.c_int] * 4), wintypes.UINT]
        refresh(hwnd, None, 0, 0, 0, 0, 0x0037)

    def on_map(event):
        if event.widget == window:
            window.after_idle(apply)

    window.bind("<Map>", on_map, add="+")


def main():
    root = tk.Tk()
    app = App(root)
    style_title_bar(root)
    if len(sys.argv) > 1:
        root.after_idle(lambda: app.open_file(Path(sys.argv[1])))
    root.mainloop()
