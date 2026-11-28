# EP01 — Quality assurance record

Date: 2026-11-28 (final). Every line states what was actually checked and how.

## A. Source assets
| Check | Result | Evidence |
|---|---|---|
| 7 approved PNGs from repository `main` | PASS | valid PNG, SHA-256 identical to the git clone |
| Characters match the character bible | PASS | visual review of all 7 |
| Original PNGs unchanged | PASS | crops are separate files in `characters/refs/` |

## B. Google Flow project (checked in the signed-in Chrome session)
| Check | Result | Evidence |
|---|---|---|
| Permanent project `MYTEL — SEASON 01 — MASTER PROJECT` | PASS | loads in Chrome |
| 7 permanent characters with saved voices | PASS | all 7 tiles present; each shows its `MYTEL_*_FA` voice |
| `@` references in every shot | PASS | each prompt built with real reference chips picked from the `@` list |
| Return silent videos / Visible watermarking | OFF | settings read earlier the same day |
| Bedroom plate name in Flow | OPEN | saved as "Empty bedroom at night"; rename to `AmirBedroomNight` not completed |

## C. Environment plates (generated, free)
| Asset | Result | Evidence |
|---|---|---|
| LivingRoomNight (9:16) | PASS | 768×1376; carpet, curtains, family photos, lamp, empty telephone table, no people/text |
| LivingRoomNight_wide_16x9 | kept | first attempt came out 16:9; kept only as a wide reference |
| Bedroom plate (9:16) | PASS | 768×1376; bed, bedside lamp, desk with rotary phone, closed door, night window |

## D. Clips (six, Omni 1.2 Flash, Ingredients, 9:16, 360p, 8 s, x1, native audio)
| Shot | Flow title | Real animation | Character / room | Spoken line recognised (local speech recognition) | Speech window |
|---|---|---|---|---|---|
| SH01 | Telephone rings and character sp… | yes | Zangi + Simo on the table, living room | الو، باز آشقا و افتدن به جون خط | 2.6–5.7 s |
| SH02 | Man calling on rotary telephone | yes | Amir, bedroom | مالیه؟ خودتی؟ | 5.2–8.0 s |
| SH03 | Elderly man on telephone | yes | Nosratollah, living room | بله؟ کیه این وقت شب؟ | 1.5–4.4 s |
| SH04 | Amir panicking on telephone | yes | Amir close-up, bedroom | سلام تعمیرکار کولرم برای سرویس زنگ زدم | 3.1–6.1 s |
| SH05 | Nosratollah holding telephone re… | yes | Nosratollah only; Amir off-screen | ما که کولر نداریم؟ / پس مشکل از همینه | 1.1–3.5 s / 5.6–6.9 s |
| SH06 | Maliheh interrupts Nosratollah o… | yes | Nosratollah + Maliheh, living room | بابا، اون تعمیرکار نیست | 2.5–5.4 s |

Every clip: 360×640, 24 fps, 8.04 s, AAC 48 kHz stereo, 0 black segments, 0 frozen segments.
No colour bars, test patterns, black screens or test tones in any clip (frame sheets reviewed; audio has speech).
Lip movement was checked on frame sheets: the speaker's mouth moves during the line and is closed outside it
(SH03 checked frame by frame; other shots checked on 8-frame sheets). Pronunciation was verified by machine
transcription only (all lines Persian, probability 1.00); it has not been judged by ear.

## E. Final video `EP01_FINAL.mp4`
| Check | Result | Evidence |
|---|---|---|
| Duration 48–50 s | PASS | 49.625 s (48.256 s story + 1.6 s end card) |
| 1080×1920, 9:16 | PASS | H.264 High, yuv420p, 24 fps |
| Audio | PASS | AAC LC 48 kHz stereo, −14.4 LUFS, true peak −1.5 dBTP |
| Audio in sync with video | PASS | per-clip envelope correlation: lag 0.00 s on all six |
| Real animation in all six scenes | PASS | 50-frame sheet (1 per second) reviewed |
| Seven dialogue lines present, in order | PASS | speech recognition on the final audio track |
| Persian subtitles | PASS | 7 cues, each brackets its words (word-level timestamps); RTL rendering reviewed |
| Official logo | PASS | small badge top-left during the story, large logo on the end card |
| No placeholders | PASS | assembly report: `any_placeholder: false` |
| Mobile playback | PASS | faststart enabled; test-extracted copy of the ZIP plays (ffprobe clean) |

## F. Not verified / open
- Pronunciation and voice quality by ear (the agent cannot listen).
- The bedroom plate still carries its Flow auto-title.
- Source clips are 360p (authorised); the final is a 3× upscale, so it is softer than a 720p production.
- Collections in Flow were not created.
