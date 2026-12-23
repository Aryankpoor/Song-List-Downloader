"""Shared colours and Windows caption styling."""

import os
import tkinter as tk
from functools import lru_cache
from pathlib import Path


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


def configure_windows():
    """Run before Tk creates a window so Windows does not upscale a 96-DPI bitmap."""
    if os.name == "nt":
        import ctypes
        ctypes.windll.user32.SetProcessDPIAware()
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("SongListDownloader.Desktop")


def pixels(widget, value):
    # Tk scales point-sized fonts automatically, but pixel distances need scaling.
    return round(value * widget.winfo_fpixels("1i") / 96)


def size_window(window, width, height, min_width, min_height):
    max_w = window.winfo_screenwidth() - pixels(window, 24)
    max_h = window.winfo_screenheight() - pixels(window, 100)
    w = min(pixels(window, width), max_w)
    h = min(pixels(window, height), max_h)
    window.minsize(min(pixels(window, min_width), w), min(pixels(window, min_height), h))
    x = max(0, (window.winfo_screenwidth() - w) // 2)
    y = max(0, (max_h - h) // 2)
    window.geometry(f"{w}x{h}+{x}+{y}")


@lru_cache
def taskbar_icon(size):
    """Keep one shared HICON alive for all windows at this size."""
    import ctypes
    from ctypes import wintypes

    load = ctypes.windll.user32.LoadImageW
    load.argtypes = [wintypes.HINSTANCE, wintypes.LPCWSTR, wintypes.UINT,
                     ctypes.c_int, ctypes.c_int, wintypes.UINT]
    load.restype = wintypes.HICON
    path = Path(__file__).with_name("icon.ico")
    return load(None, str(path), 1, size, size, 0x0010)  # IMAGE_ICON, LR_LOADFROMFILE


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

        # Windows uses ICON_BIG for the taskbar and Alt+Tab. Keep ICON_SMALL blank.
        icon = taskbar_icon(ctypes.windll.user32.GetSystemMetrics(11))  # SM_CXICON
        if icon:
            send = ctypes.windll.user32.SendMessageW
            send.argtypes = [wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM]
            send.restype = wintypes.LPARAM
            send(hwnd, 0x0080, 1, icon)  # WM_SETICON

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
