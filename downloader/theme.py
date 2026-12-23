"""Shared colours and Windows caption styling."""

import os
import tkinter as tk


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
