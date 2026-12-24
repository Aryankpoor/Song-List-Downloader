<div align="center">

# Song List Downloader

**Import a track list, explore your music taste and choose which matches to save.**

[![Platform · Windows x64](https://img.shields.io/badge/Windows-x64-151515?style=flat-square&labelColor=242424&logoColor=36DF81)](#get-the-app)
[![Build · Portable EXE](https://img.shields.io/badge/Build-portable_EXE-36DF81?style=flat-square&labelColor=242424)](#build-the-portable-exe)
[![Import · CSV and Excel](https://img.shields.io/badge/Import-CSV_%2B_XLSX-36DF81?style=flat-square&labelColor=242424)](#supported-spreadsheets)
[![Source · Python 3.14](https://img.shields.io/badge/Python-3.14-36DF81?style=flat-square&labelColor=242424&logo=python&logoColor=36DF81)](#run-from-source)

[Get the app](#get-the-app) · [Exportify guide](#exportify-guide) · [Taste Finder](#taste-finder) · [Visual walkthrough](#visual-walkthrough) · [Troubleshooting](#troubleshooting) · [Developer guide](#developer-guide) · [Publish a release](#publish-a-github-release)

</div>

Song List Downloader opens a CSV or Excel track list, looks for the same recordings on YouTube, and saves audio to a folder you choose. It shows search and download progress and keeps failed or ambiguous tracks in a review panel. The Windows interface uses a near-black background and green accents.

**Open file** works without a Spotify account. **Exportify guide** walks you through exporting a Spotify playlist in your browser. **Taste Finder** explores a local CSV or Excel file offline.

## Get the app

1. On the GitHub repository page, open **Releases** and expand **Assets** on the release you want.
2. Download **`Downloader.exe`** and open it from any folder. If you built it yourself, open `dist\windows\Downloader.exe`.
3. Use a local file or follow the Exportify guide below. Search and download require internet access. The executable bundles Python, Node.js, and FFmpeg. The laptop or PC running it can use those bundled copies.

> [!NOTE]
> If the repository has no release yet, use [Build the portable EXE](#build-the-portable-exe). The executable is uploaded separately as a release asset.

## Exportify guide

Already have a CSV or Excel file? Click **Open file**. No developer account, Client ID or Spotify login is required in Song List Downloader.

To bring over Liked Songs or a playlist, use [Exportify](https://exportify.net/), an independent website by [Pavel Komarov](https://github.com/pavelkomarov/exportify). The site handles the export. Song List Downloader only reads the file you choose.

1. In the downloader, click **Exportify guide** → **Open Exportify**. Leave the guide open while you use the browser.
2. On Exportify, select **Get Started**. Sign in on Spotify’s page and review what Exportify asks to access before approving.
3. Find **Liked Songs** or the playlist you want. Choose **Export** on its row. Save the CSV somewhere easy to find, such as Downloads. If you have a ZIP archive, extract the desired CSV first.
4. Return to the guide, click **Open exported CSV** and choose your file. Check the track count. If needed, use **Map columns** to assign the title and artist.
5. Choose **Taste Finder** to explore the list locally, or choose an output folder and quality and click **Search tracks**. Review matches before downloading.

![Exportify guide with steps to save a playlist and open the exported CSV](docs/screenshots/exportify-guide.png)

> [!TIP]
> If the browser does not open, visit [exportify.net](https://exportify.net/) manually. You can also close the guide and use **Open file** later. Exportify is a separate service and may change its availability or the columns it provides.

## Taste Finder

1. Open a CSV or Excel workbook and select a worksheet. Use **Map columns** if the title or artist headings differ. You can also open **Taste Finder** first and pick a local file.
2. Check the top artists, genres, release decades and medians. Each recording contributes one credit split among its artists, and one split among its genres. Duplicate recordings count once in the summary. Your download rows stay unchanged.
3. Pick two different songs. Type part of a title or artist and open the dropdown to filter it. Click **Find songs** to see up to ten other recordings from the same file. Select a result for its distance to each song and the fields used.

![Taste Finder showing artist, genre and decade charts and two suggested songs](docs/screenshots/taste-finder.png)

**Lower distance** means a closer match to both songs. **Coverage** measures how much of the two songs' shared metadata the candidate has. Neither number predicts the chance that you will like a song.

<details>
<summary>What goes into the ranking?</summary>

The algorithm adapts the two-song experiment from the local Taste Finder notebook. The original library analysis was inspired by [Pavel Komarov's notebook](https://exportify.net/taste_analysis).

- Feel uses energy, danceability and valence. Texture uses acousticness, instrumentalness, speechiness and liveness. Other groups compare tempo, release year, duration and genre overlap.
- A candidate needs at least two comparable groups and 75% weighted coverage. The score penalizes the larger distance, imbalance between distances and missing data. Larger libraries also use a cutoff based on the nearest 35% of candidates for each song.
- With only titles and artists you still get an artist summary. Add more columns, such as `Release Date`, `Duration (ms)`, `Genres`, `Tempo` and `Energy`, for comparisons. Try another pair if the songs have few shared traits.

</details>

## Choose your layout

The mode selector sits beside **Taste Finder**. **Beginner** guides you through three screens.

1. Open the Exportify guide or a file, check the worksheet and map columns as needed.
2. Choose audio quality and the output folder.
3. Search, choose which tracks to save and manage the batch. **Back** lets you change settings while idle.

**Advanced** shows all three groups together. The app remembers your mode, quality and destination in `%LOCALAPPDATA%\Downloader\preferences.json`. Switching views keeps your current batch.

## Visual walkthrough

These screenshots show Song List Downloader v0.4.0 in Beginner mode. The four songs and the search and download results are simulated.

### 1. Open a spreadsheet

Click **Open file**, then pick a `.csv` or `.xlsx` from wherever you saved it. For a workbook with several sheets, use the worksheet dropdown to choose the track list. Check the imported track count at the top right.

![Song List Downloader in Beginner mode with Exportify guide, Open file and Map columns](docs/screenshots/01-open-file.png)

### 2. Check the column mapping

Song List Downloader recognizes common headers such as `Track Name` and `Artist Name(s)`. If your headings are different, click **Map columns**. Choose separate columns for **Title** and **Artist**, select any available album and duration fields, then click **Apply columns**.

![Map spreadsheet columns dialog with title, artist, album, and duration selected](docs/screenshots/02-map-columns.png)

### 3. Choose quality and an output folder

Select an audio option, click **Choose folder**, then advance to the batch screen and click **Search tracks**. You can also use the default `Music\Downloaded-list` folder under your Windows user profile.

| Audio option | What it saves |
| --- | --- |
| **Best available** | The selected source audio in its original encoding. The file extension depends on the source. |
| **MP3 · 320 kbps** | A high-bitrate MP3. This uses more space than the lower MP3 settings. |
| **MP3 · 192 kbps** | An MP3 with a balance of file size and bitrate. |
| **MP3 · 128 kbps** | A smaller MP3. |

> [!TIP]
> Choose **Best available** to preserve the source encoding. A higher MP3 bitrate cannot recover detail missing from the source.

![Audio settings with MP3 at 192 kbps, the destination folder and Next: Run batch](docs/screenshots/03-quality-and-folder.png)

### 4. Follow the search

The **Searching YouTube** counter covers the rows in the batch. The line underneath shows the track being checked. Song List Downloader compares candidates using signals such as title, artist, runtime, version, and release metadata.

![Progress panel showing Searching YouTube, track 3 of 4](docs/screenshots/04-searching.png)

#### Select matched tracks and start downloads

When search finishes, check the tracks you want. **Select all** and **Clear selection** work on the entire match list. The MP3 estimate updates when you change the selection or bitrate and describes finished files. Tracks without a known duration are excluded from the estimate. **Best available** depends on the source format and has no advance size estimate.

![Two checked tracks and an estimated 10.1 MB of finished MP3 audio](docs/screenshots/select-matches.png)

Click **Download selected** to start. Where the source reports a time estimate, download progress shows how much time remains for the current track. Audio conversion has its own status.

### 5. Follow downloads or pause the batch

**Pause** keeps the active batch and selection in memory. A pending network call or conversion can finish before the app displays **Paused**. Click **Resume** to continue. **Cancel batch** also works while paused. It discards the unfinished transfer and retains completed files and saved matches. Closing a running batch has the same effect.

To resume after closing the app, reopen the same track list and select the same quality and output folder. Click **Continue search** to finish searching or **Review matches** to choose tracks already found. Song List Downloader skips completed files it can still find.

![Download progress for the second matched track, with separate batch and current-file bars](docs/screenshots/05-downloading.png)

### 6. Review anything that needs attention

**Review matches** lets you choose songs with checkboxes. Several good uploads of the same recording no longer force you to choose a video. Strong matches take priority. Likely matches with minor metadata or timing differences stay selected too.

After downloading, **Verify downloads** lists only likely matches that still need a check. Compare the filename, candidate and match details, then use **Mark verified** to clear a track from this list. Verification is saved with the batch. **Needs attention** handles missing, conflicting and failed matches separately.

For batches created before this change, click **Continue search** to reassess old review rows. This preserves queued choices and completed files.

1. Select a row in **Needs attention**, choose a candidate, and click **Open candidate** if you want to compare the recording on YouTube.
2. Click **Save choice** and move on to the next row. To change a choice, select another candidate and save it. To unqueue the row, select its saved candidate and click **Remove choice**.
3. Click **Download queued** to download all saved choices, including any rows hidden by the filter. Choices are saved with the batch, so you can reopen the same spreadsheet, quality, and destination to finish later. Failed downloads stay in the queue for retry.

**Download now** downloads one candidate immediately. **Retry row** retries the selected row. Click **Open output folder** to see the files that were saved.

![Finished batch with two downloaded tracks and two unresolved rows, including a selected candidate with its matching evidence](docs/screenshots/06-needs-attention.png)

| Status | What you can do |
| --- | --- |
| **Review match** | Compare the candidate links, check the artist, version, and length, then choose the right recording if you can confirm it. |
| **No match** | Verify the spreadsheet’s spelling and credits. Add album and duration if available, then try again. |
| **Missing metadata** | Make sure the row has both a title and an artist and that the two columns are mapped correctly. |
| **Search failed** | Check your connection, read the row details, and retry. |
| **Download failed** | Read the row details and retry if the issue is temporary. If the source is unavailable, check the other candidates. |

## Supported spreadsheets

Use a header row followed by one track per row. **Title** and **artist** are required for matching. **Album** and **duration** help distinguish versions. A header like `Duration (ms)` means milliseconds. A plain numeric `Duration` means seconds, and `mm:ss` also works.

See the [example CSV](examples/sample_tracks.csv) for the expected headers. You can also open `Liked_Songs.csv` exported by [Exportify](https://exportify.net/). For file import, Exportify handles the Spotify sign-in and file export. If you share your own export, remove `Added By` to avoid publishing your Spotify account identifier. `Added At` reveals when you added the tracks. Both columns are optional.

<details>
<summary>How matching, privacy, and resume work</summary>

- Song List Downloader sends the title and artist, and sometimes the album, to YouTube as search terms. It parses the spreadsheet locally.
- Runtime, official or label audio, and release metadata help rank candidates. A known version or release conflict can prevent an automatic match. Eligible results are ranked by confidence and then score. An ISRC is useful when the candidate metadata includes the same recording code.
- Local checkpoints in `%LOCALAPPDATA%\Downloader\sessions` store track candidates, statuses, and output paths. A checkpoint is identified by the parsed rows, chosen quality, and destination. Changes to those inputs can start a separate batch.
- Use Song List Downloader with audio you’re authorized to download. YouTube availability and supported formats may vary by video, region, and time. [YouTube Terms of Service](https://www.youtube.com/t/terms)

</details>

## Troubleshooting

<details>
<summary>My file opens but I cannot start a batch</summary>

Select the correct worksheet, then use **Map columns** to assign both **Title** and **Artist**. Verify that the first populated row contains column headers. If you have a legacy `.xls` workbook, save a copy as `.xlsx` or `.csv`.

</details>

<details>
<summary>A YouTube video plays in the browser but the app reports a failure</summary>

Read the row’s failure details. The video may have access restrictions, lack a usable audio format, or be affected by a temporary YouTube or network error. Retry the row or inspect the other candidates. If many unrelated tracks fail together, check for a newer Song List Downloader release or reproduce the issue from source before changing the downloader dependency.

</details>

<details>
<summary>Resume starts a fresh batch or audio is missing</summary>

Compare the spreadsheet rows and column mapping, destination folder, and quality with the original batch. A change can select a different checkpoint. Use **Open output folder** to confirm the location. If the app cannot write there, choose a folder under your own Windows user profile.

</details>

## Developer guide

### Run from source

Install **Python 3.14 with Tkinter** and **Node.js 24** on Windows. Make sure `python` and `node` are on `PATH`. Open PowerShell at the project root and run:

```powershell
python --version
node --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

You can also pass a spreadsheet path at launch:

```powershell
.\.venv\Scripts\python.exe app.py .\examples\sample_tracks.csv
```

### How the code fits together

```mermaid
flowchart LR
    A[CSV or Excel] --> B[Read and map columns]
    B --> T[Local Taste Finder]
    S[Exportify in browser] -->|Save CSV and return| A
    B --> C[Search YouTube with yt-dlp]
    C --> D[Rank candidates]
    D -->|Strong match| R[Select matched tracks]
    R --> E[Download source audio]
    E -->|MP3 or audio extraction needed| F[Process with FFmpeg]
    E -->|Source encoding| G[Save to output folder]
    F --> G
    D -->|Ambiguous or missing| H[Needs attention]
    E -->|Download failed| H
    H -->|Candidate approved| E
    H -->|Search retried| C
```

| File or folder | Role | Where to make changes |
| --- | --- | --- |
| [`app.py`](app.py) | Executable entry point. Calls the desktop UI. | Change startup wiring here. See `main()` in `ui.py` for workbook arguments. |
| [`downloader/__init__.py`](downloader/__init__.py) | Declares the Python package. | Leave app behavior in the modules below. |
| [`downloader/ui.py`](downloader/ui.py) | Tkinter window, file picker, column mapping dialog, progress and results, and worker-to-UI event handling. | Edit `App.build()` for layout, `App.open_file()` for importing a batch, and `App.pump()` for progress. |
| [`downloader/theme.py`](downloader/theme.py) | Shared dark palette, Windows DPI scaling and taskbar icon. | Change the color constants or `style_title_bar()`. |
| [`downloader/icon.svg`](downloader/icon.svg), [`icon.ico`](downloader/icon.ico) | Original vector logo and Windows icon. | Export the SVG to a multi-size ICO after edits. The build embeds the ICO and bundles it for the running window. |
| [`downloader/dialogs.py`](downloader/dialogs.py) | Exportify instructions, browser link and Taste Finder controls. | Edit `ExportifyDialog` or `TasteDialog`. |
| [`downloader/taste.py`](downloader/taste.py) | Local recording profiles and two-song comparisons. | Adjust `BLOCKS`, `WEIGHTS` and `rank_bridges()`. |
| [`tests/`](tests/) | Offline regression tests. | Use synthetic tracks and mocked browser and file picker actions. |
| [`downloader/library.py`](downloader/library.py) | Reads imports and normalizes metadata into `Track` records. Scores YouTube candidates. | Edit `FIELDS` for header aliases, `read_sheet()` and `duration_seconds()` for parsing, and `MARKERS`, `rank_candidates()`, and `best_match()` for match rules. |
| [`downloader/jobs.py`](downloader/jobs.py) | Runs search and downloads, calls FFmpeg, and saves resumable state. | Edit `Service.search()` for queries, `QUALITY` and `Service.download()` for format options, and `run_batch()` or `Checkpoint` for retries and state. |
| [`requirements.txt`](requirements.txt) | Pins the Python packages used at runtime. | Update dependencies here, then retest live search, conversion, and packaging. |
| [`build.ps1`](build.ps1) | Stages FFmpeg and packages the app, Node.js, and supporting files with PyInstaller. | Edit this script to change the executable name, output path, or bundled dependencies. |
| [`.gitignore`](.gitignore) | Excludes environments, build products, and local media or spreadsheets. | Add a targeted exception for a sanitized fixture if you need another sample. |
| [`README.md`](README.md), [`docs/screenshots/`](docs/screenshots/), [`examples/sample_tracks.csv`](examples/sample_tracks.csv) | User guide, app screenshots, and a synthetic import fixture. | Update these when controls, import behavior, or setup steps change. |

### What to verify after an edit

Run `.\.venv\Scripts\python.exe -m unittest discover -s tests -v` from the repository root. Tests use hidden Tk windows. Verify the guide opens Exportify in a browser and that opening an exported CSV leaves the choice to search or analyze it with the user.

1. Open the sample CSV and confirm that the track count and automatic column mapping are correct. Check an `.xlsx` file and try remapping a file with unfamiliar headers.
2. If you change matching, compare a known recording with a live version, a remix, and a close match from a different release. Verify that uncertain results appear in **Needs attention**.
3. If you change downloads, test **Best available** and an MP3 preset on a small set of tracks you’re authorized to save. Open the output files and check the chosen folder, file type, and playback.
4. Pause and resume with the same settings. Confirm that completed files aren’t re-downloaded and that a failed row can be retried without rerunning the full list.
5. If you change a dependency or the build, open the packaged executable on Windows and repeat an import and a small batch. A clean Windows test machine can confirm that external Python, Node.js, and FFmpeg installations are unnecessary at runtime.

## Build the portable EXE

Close any running copy before rebuilding. After completing [Run from source](#run-from-source), run:

```powershell
.\.venv\Scripts\python.exe -m pip install pyinstaller==6.22.3
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\build.ps1" -Python ".\.venv\Scripts\python.exe"
Get-Item .\dist\windows\Downloader.exe
```

The executable is **`dist\windows\Downloader.exe`**. The script collects the installed `yt-dlp` dependencies, your `node.exe`, and the FFmpeg binary supplied by the `imageio-ffmpeg` Windows wheel. `build/`, `dist/`, and the generated `.spec` file are local build outputs.

## Publish a GitHub Release

1. Put `app.py`, `downloader/`, `tests/`, `build.ps1`, `requirements.txt`, `README.md`, `.gitignore`, `docs/`, and `examples/` in the root of the GitHub repository. Commit and push the source. Keep private spreadsheets, downloaded audio, and generated build folders local.
2. Build and test `dist\windows\Downloader.exe`. Review the release’s dependency licenses and prepare the required notices and corresponding source for the exact versions distributed. Record which Node.js and FFmpeg builds were bundled. [Node.js license](https://github.com/nodejs/node/blob/main/LICENSE) · [yt-dlp notices](https://github.com/yt-dlp/yt-dlp/blob/master/THIRD_PARTY_LICENSES.txt) · [FFmpeg distribution guidance](https://ffmpeg.org/legal.html)
3. On GitHub, open **Releases → Draft a new release**. Create a version tag, such as `v0.1.0`, and select the commit used for the build.
4. Write the release notes and attach **`Downloader.exe`** with the applicable notices and source assets. Review the draft, then choose **Publish release**. [GitHub release instructions](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
5. Open the release page and verify that the executable is listed under **Assets**. You can link to that page from the repository once the release is live.
