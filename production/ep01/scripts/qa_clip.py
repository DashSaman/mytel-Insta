"""QA for one real Google Flow clip.

Reports stream properties, black/frozen-frame checks, writes a contact sheet of
frames, and transcribes the spoken audio locally (faster-whisper) with timestamps,
comparing it with the expected Persian line(s).

Usage: python qa_clip.py <clip.mp4> <out_dir> <expected_line_1> [expected_line_2 ...]
Run with the project's .venv Python (faster-whisper + numpy installed there).
"""
import json
import pathlib
import re
import subprocess
import sys

DIACRITICS = re.compile(r"[\u064B-\u065F\u0670\u200C\u200F\u200E]")
PUNCT = re.compile(r"[^\w\s\u0600-\u06FF]", re.UNICODE)


def run(cmd: list[str]) -> str:
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0:
        sys.stderr.write(p.stderr[-1500:])
        raise SystemExit(f"failed: {cmd[0]}")
    return p.stdout


def normalise(text: str) -> list[str]:
    text = DIACRITICS.sub("", text).replace("ي", "ی").replace("ك", "ک").replace("ۀ", "ه").replace("ة", "ه")
    return [t for t in PUNCT.sub(" ", text).split() if t]


def recall(expected: list[str], heard: list[str]) -> float:
    if not expected:
        return 0.0
    pool, hit = list(heard), 0
    for w in expected:
        for i, h in enumerate(pool):
            if h == w or (len(w) > 3 and (h.startswith(w[:4]) or w.startswith(h[:4]))):
                hit += 1
                del pool[i]
                break
    return hit / len(expected)


def main(argv: list[str]) -> int:
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8", errors="replace")
    clip, out = pathlib.Path(argv[0]), pathlib.Path(argv[1])
    expected = argv[2:]
    out.mkdir(parents=True, exist_ok=True)
    info = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(clip)]))
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    report = {
        "file": clip.name,
        "duration_s": round(dur, 3),
        "video": v and {"codec": v["codec_name"], "size": [v["width"], v["height"]], "fps": v["r_frame_rate"], "frames": v.get("nb_frames")},
        "audio": a and {"codec": a["codec_name"], "rate": a["sample_rate"], "channels": a["channels"]},
    }
    # Black / frozen detection (thresholds: black >= 98 % of the picture, frozen for >= 2 s).
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(clip), "-vf", "blackdetect=d=0.2:pix_th=0.10,freezedetect=n=0.001:d=2", "-an", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    report["black_segments"] = len(re.findall(r"black_start", log))
    report["freeze_segments"] = len(re.findall(r"freeze_start", log))
    # Frame colour statistics: reject colour bars / flat test patterns (very low luma variance or huge saturated stripes).
    stats = run(["ffmpeg", "-v", "error", "-i", str(clip), "-vf", "scale=64:114,format=gray", "-f", "rawvideo", "-"])
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(clip), "-vf", "scale=64:114,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    import numpy as np

    frames = np.frombuffer(raw, dtype=np.uint8)
    n = frames.size // (64 * 114)
    fr = frames[: n * 64 * 114].reshape(n, 114, 64).astype(np.float64)
    report["sampled_frames"] = int(n)
    report["mean_luma"] = round(float(fr.mean()), 1) if n else None
    report["luma_std_between_frames"] = round(float(fr.mean(axis=(1, 2)).std()), 2) if n > 1 else None
    report["mean_motion_between_frames"] = round(float(np.abs(np.diff(fr, axis=0)).mean()), 2) if n > 1 else None
    # Audio level / spectral character (reject silence or pure tones).
    vol = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(clip), "-vn", "-af", "volumedetect,astats=metadata=0:reset=0", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.search(r"max_volume: ([-\d.]+) dB", vol)
    report["audio_max_db"] = float(m.group(1)) if m else None
    m2 = re.search(r"mean_volume: ([-\d.]+) dB", vol)
    report["audio_mean_db"] = float(m2.group(1)) if m2 else None
    # Contact sheet: 8 evenly spaced frames.
    run(["ffmpeg", "-v", "error", "-y", "-i", str(clip), "-vf", f"fps=8/{dur:.3f},scale=270:-1,tile=8x1", "-frames:v", "1", str(out / "contact.png")])
    # Speech recognition with timestamps.
    from faster_whisper import WhisperModel

    model = WhisperModel("medium", device="cpu", compute_type="int8")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(clip), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], check=True, capture_output=True).stdout
    import numpy as np

    audio = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
    segments, info2 = model.transcribe(audio, language="fa", beam_size=5, vad_filter=False, word_timestamps=True)
    segs = []
    for s in segments:
        segs.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()})
    heard = " ".join(x["text"] for x in segs)
    report["asr"] = {"language": info2.language, "language_probability": round(info2.language_probability, 3), "segments": segs, "heard": heard}
    report["expected"] = expected
    exp_words = normalise(" ".join(expected))
    report["token_recall_vs_expected"] = round(recall(exp_words, normalise(heard)), 3) if heard.strip() else 0.0
    (out / "qa.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
