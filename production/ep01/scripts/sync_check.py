"""Measure audio sync between the assembled episode and its source clips.

For each clip, compare the episode's audio in that clip's time window with the
clip's own audio using envelope cross-correlation. Lag 0 means the episode's
audio is placed exactly where the clip's video is.

Usage: python sync_check.py <final.mp4> <clips_dir> [max_clip_seconds]
"""
import pathlib
import subprocess
import sys

import numpy as np

CLIPS = [f"EP01_SH0{n}.mp4" for n in range(1, 7)]
RATE = 8000


def envelope(path: str, start: float | None, dur: float | None) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error"]
    if start is not None:
        cmd += ["-ss", f"{start:.4f}"]
    cmd += ["-i", path]
    if dur is not None:
        cmd += ["-t", f"{dur:.4f}"]
    cmd += ["-vn", "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"]
    pcm = subprocess.run(cmd, capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float64) / 32768.0
    # 10 ms RMS envelope.
    win = RATE // 100
    n = x.size // win
    e = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(axis=1))
    return e - e.mean()


def duration(path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True).stdout
    return float(out)


def main(argv: list[str]) -> int:
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8", errors="replace")
    final, clips_dir = argv[0], pathlib.Path(argv[1])
    max_clip = float(argv[2]) if len(argv) > 2 else 8.043
    offset = 0.0
    worst = 0.0
    for name in CLIPS:
        clip = clips_dir / name
        d = min(duration(clip), max_clip)
        a = envelope(clip, None, d)
        b = envelope(final, offset, d)
        n = min(a.size, b.size)
        a, b = a[:n], b[:n]
        corr = np.correlate(b, a, mode="full")
        lags = np.arange(-n + 1, n)
        window = np.abs(lags) <= RATE // 100 * 150  # +-1.5 s
        lag = int(lags[window][np.argmax(corr[window])])
        lag_s = lag / 100.0
        peak = float(corr.max() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))
        worst = max(worst, abs(lag_s))
        print(f"{name}: episode window starts {offset:7.3f}s | audio lag {lag_s:+.2f}s | correlation {peak:.3f}")
        offset += d
    print(f"total story window {offset:.3f}s | worst |lag| = {worst:.2f}s")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
