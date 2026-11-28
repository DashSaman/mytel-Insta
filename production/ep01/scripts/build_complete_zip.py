"""Build MYTEL_EP01_COMPLETE.zip from the real EP01 deliverables.

Pipeline test renders / placeholder footage are excluded by construction:
only the listed real files are added, and the builder refuses to run if any
file name contains "test" or "placeholder".

Usage: python -I build_complete_zip.py <ep01_dir> <out_zip>
"""
import hashlib
import pathlib
import sys
import zipfile

FILES = [
    "EP01_FINAL.mp4",
    "EP01_FINAL.report.json",
    "EP01_SUBTITLES.srt",
    "EP01_SUBTITLES.ass",
    "MYTEL_FLOW_ASSET_REGISTRY.json",
    "characters/amir.png", "characters/malihe.png", "characters/haj-nosratollah.png", "characters/mr-zangi.png",
    "characters/simo.png", "characters/mrs-dokmei.png", "characters/ghodrati.png",
    "environments/living-room-night.png", "environments/amir-bedroom-night.png",
    "source_clips/EP01_SH01.mp4", "source_clips/EP01_SH02.mp4", "source_clips/EP01_SH03.mp4",
    "source_clips/EP01_SH04.mp4", "source_clips/EP01_SH05.mp4", "source_clips/EP01_SH06.mp4",
    "production/CREDIT_USAGE.csv", "production/QUALITY_ASSURANCE.md", "production/PRODUCTION_REPORT.md",
    "production/EP01_CUES.json",
]
PATTERNS = [
    "characters/refs/*.png", "environments/_downloads/*.jpg", "voices/*.wav", "voices/*.md", "prompts/*",
    "branding/mytel-logo-HOME-EXACT-512.png", "branding/mytel-logo-mobile-2x.png", "branding/mytel_logo_transparent.png",
    "branding/mytel_logo_badge.png", "production/voice_asr_check*.json", "scripts/*.py",
]
QA = {
    "_qa/final/sheet_1fps.png": "qa/final_frame_sheet_1_per_second.png",
    "_qa/final/sheet_subs.png": "qa/final_subtitle_frames.png",
    "_qa/final/qa.json": "qa/final_speech_recognition.json",
    "_qa/clips/SH01/contact.png": "qa/clips/SH01_frames.png",
    "_qa/clips/SH02/contact.png": "qa/clips/SH02_frames.png",
    "_qa/clips/SH03/contact.png": "qa/clips/SH03_frames.png",
    "_qa/clips/SH03/mouth.png": "qa/clips/SH03_mouth_movement.png",
    "_qa/clips/SH04/contact.png": "qa/clips/SH04_frames.png",
    "_qa/clips/SH05/contact.png": "qa/clips/SH05_frames.png",
    "_qa/clips/SH06/contact.png": "qa/clips/SH06_frames.png",
}
QA.update({f"_qa/clips/SH0{n}/qa.json": f"qa/clips/SH0{n}_check.json" for n in range(1, 7)})
README = """# MYTEL — EP01 COMPLETE (الو... فوت نکن!)

EP01_FINAL.mp4 — 49.6 s, 1080x1920 (9:16), 24 fps, H.264 + AAC.
Six real Google Flow clips (Omni 1.2 Flash, 360p source upscaled to 1080x1920), native Persian dialogue and
sound, Persian subtitles timed from the real speech, official mytel.one logo, end card.

Contents
- EP01_FINAL.mp4 / EP01_SUBTITLES.srt      the episode and its subtitles
- source_clips/                             the six real Flow clips, unmodified (360x640, 8.04 s each)
- environments/                             the two environment plates (+ the original Flow downloads)
- characters/                               the 7 approved originals and the reference views uploaded to Flow
- voices/                                   the 7 saved voice previews and their profiles
- prompts/                                  the prompts used
- MYTEL_FLOW_ASSET_REGISTRY.json            project, characters, voices, assets, costs
- production/                               credit ledger, QA record, production report
- qa/                                       frame sheets and speech-recognition reports used for verification
- scripts/                                  the local pipeline (subtitles, assembly, checks)

No placeholder or pipeline-test footage is included.
"""


def sha256(p: pathlib.Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main(argv: list[str]) -> int:
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8", errors="replace")
    ep01, out_zip = pathlib.Path(argv[0]), pathlib.Path(argv[1])
    files = [ep01 / f for f in FILES]
    for pattern in PATTERNS:
        files += [p for p in ep01.glob(pattern) if p.is_file()]
    files += [ep01 / src for src in QA if (ep01 / src).is_file()]
    files = sorted(set(files), key=lambda p: p.as_posix())
    missing = [f for f in FILES if not (ep01 / f).is_file()]
    if missing:
        raise SystemExit(f"missing required files: {missing}")
    banned = [p for p in files if any(t in p.name.lower() for t in ("test", "placeholder"))]
    if banned:
        raise SystemExit(f"refusing to package test/placeholder files: {banned}")
    out_zip.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=4) as zf:
        zf.writestr("README.md", README)
        for p in files:
            zf.write(p, p.relative_to(ep01).as_posix())
    with zipfile.ZipFile(out_zip) as zf:
        bad = zf.testzip()
        names = zf.namelist()
        infos = {i.filename: i for i in zf.infolist()}
        final_hash_ok = hashlib.sha256(zf.read("EP01_FINAL.mp4")).hexdigest() == sha256(ep01 / "EP01_FINAL.mp4")
    print(f"zip: {out_zip.name} | {out_zip.stat().st_size / 1e6:.1f} MB | {len(names)} entries | integrity {'OK' if bad is None else 'CORRUPT ' + str(bad)}")
    print(f"EP01_FINAL.mp4 inside zip identical to the file on disk: {final_hash_ok} ({infos['EP01_FINAL.mp4'].file_size / 1e6:.1f} MB)")
    print("clips packaged:", sorted(n for n in names if n.startswith("source_clips/")))
    print("test/placeholder entries:", [n for n in names if "test" in n.lower() or "placeholder" in n.lower()])
    return 0 if bad is None and final_hash_ok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
