# EP01 — Production report (الو... فوت نکن!)

Date: 2026-11-28 · Status: **episode delivered** (`EP01_FINAL.mp4`, 49.6 s).

## Outcome
Six real Google Flow clips were generated with the seven saved characters and their saved Persian voices, two
environment plates were created, and the existing pipeline assembled `EP01_FINAL.mp4` (1080×1920, Persian
subtitles, official logo, end card). 48 of the day's 50 credits were used; 2 remain.

## How generation was unblocked
- The embedded browser was rejected by Flow ("unusual activity") and later received HTTP 403. It was not used again.
- Generation ran in the user's own signed-in Chrome through OS-level Computer Use: nothing was spoofed, disabled or
  re-routed, and no verification prompt appeared. Flow accepted every request.
- First action in Chrome: the prompt bar was on Veo 3.1 - Quality with x2 (200 credits per generation). It was set to
  Omni 1.2 Flash, 360p, 8 s, x1 (8 credits) before anything was generated.

## Credits
| Item | Count | Credits |
|---|---|---|
| Environment images (Nano Banana 2.1) | 3 | 0 |
| Clips (Omni 1.2 Flash, 360p, 8 s, x1) | 6 | 48 |
| **Total** | | **48** (balance after: 2; refreshes daily at 16:31) |

## Flow assets created today
| Asset | Flow title | File |
|---|---|---|
| Living room (9:16) | LivingRoomNight | environments/living-room-night.png |
| Living room (16:9, wide reference) | LivingRoomNight_wide_16x9 | — |
| Bedroom (9:16) | Empty bedroom at night | environments/amir-bedroom-night.png |
| SH01 | Telephone rings and character sp… | source_clips/EP01_SH01.mp4 |
| SH02 | Man calling on rotary telephone | source_clips/EP01_SH02.mp4 |
| SH03 | Elderly man on telephone | source_clips/EP01_SH03.mp4 |
| SH04 | Amir panicking on telephone | source_clips/EP01_SH04.mp4 |
| SH05 | Nosratollah holding telephone re… | source_clips/EP01_SH05.mp4 |
| SH06 | Maliheh interrupts Nosratollah o… | source_clips/EP01_SH06.mp4 |

## Deviations from the plan, all small
- **360p** was used for all six clips, as authorised, to fit 48 seconds inside 50 credits. The final video is a 3× upscale.
- **Two living-room images**: the first came out 16:9 (the image aspect had not been set), so a 9:16 one was generated;
  the wide one is kept as an extra reference.
- **SH01 prompt** was typed with «عاشقها» (no zero-width joiner) because the typing tool reordered the line around that
  character. Same pronunciation; the subtitle keeps «عاشق‌ها».
- **SH05** was generated in one pass with both Nosratollah and Amir attached; Amir stays off-screen as prompted.
- **Bedroom plate** keeps its auto-title in Flow ("Empty bedroom at night"); the rename control was not reachable.
- **Output frame rate** is 24 fps (the clips' own rate) to avoid judder; the assembly script gained an `--fps` option.

## Changes outside this folder
- **Flow account:** 3 images, 6 videos added to the project. Other projects untouched.
- **Chrome:** one tab on the project page, left open. No other tab, setting or extension was changed.
  The clipboard was not modified by the agent.
- **Downloads folder:** the 9 downloaded files were moved into this folder (`environments/_downloads`, `source_clips/_downloads`).
- **This PC:** the isolated Python environment and the two Whisper models (~2 GB) from the earlier session remain.

## For Episode 02
Everything is reusable inside the Flow project: 7 characters with voices, 2 environments. The working recipe per shot is in
`prompts/EP01_MASTER_PROMPT.md`; enter each `@` reference through the picker, keep x1, and budget 8 credits per 8-second
clip at 360p (24 at 720p).
