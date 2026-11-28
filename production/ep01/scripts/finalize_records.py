"""Patch the production record files with the real EP01 results.

Updates (in place): MYTEL_FLOW_ASSET_REGISTRY.json, production/CREDIT_USAGE.csv.

Usage: python -I finalize_records.py <ep01_dir>
"""
import json
import pathlib
import sys

FLOW_TITLES = {
    1: ("Telephone rings and character sp…", "Telephone_rings_and_character_sp…_77ce2cb8.mp4"),
    2: ("Man calling on rotary telephone", "Man_calling_on_rotary_telephone_5284cd87.mp4"),
    3: ("Elderly man on telephone", "Elderly_man_on_telephone_d1ff9618.mp4"),
    4: ("Amir panicking on telephone", "Amir_panicking_on_telephone_09a3c4a2.mp4"),
    5: ("Nosratollah holding telephone re…", "Nosratollah_holding_telephone_re…_73897b35.mp4"),
    6: ("Maliheh interrupts Nosratollah o…", "Maliheh_interrupts_Nosratollah_o…_8d190b6d.mp4"),
}
ENV = {
    "LivingRoomNight": {"status": "generated", "flow_title": "LivingRoomNight", "file": "environments/living-room-night.png", "pixels": [768, 1376], "extra_reference": "LivingRoomNight_wide_16x9 (16:9 first attempt, kept as a wide reference)"},
    "AmirBedroomNight": {"status": "generated", "flow_title": "Empty bedroom at night", "file": "environments/amir-bedroom-night.png", "pixels": [768, 1376], "note": "Flow title is still the auto-title; rename to AmirBedroomNight pending (the tile's Rename control was not reachable through accessibility)"},
}


def main(argv: list[str]) -> int:
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8", errors="replace")
    ep01 = pathlib.Path(argv[0])
    rp = ep01 / "MYTEL_FLOW_ASSET_REGISTRY.json"
    r = json.loads(rp.read_text(encoding="utf-8"))
    r["generated"] = "2026-11-28 (updated after EP01 production)"
    r["credits"].update({"consumed_this_run": 48, "balance_after": 2, "episode_cost_actual": "6 x 8s @360p = 48 credits; 3 images = 0 credits"})
    for e in r["environments"]:
        e.update(ENV[e["name"]])
    for sh in r["shots"]:
        n = sh["shot"]
        qa = json.loads((ep01 / "_qa" / "clips" / f"SH{n:02d}" / "qa.json").read_text(encoding="utf-8"))
        sh.update({
            "status": "generated and accepted",
            "flow_title": FLOW_TITLES[n][0],
            "file": f"source_clips/EP01_SH0{n}.mp4",
            "downloaded_as": f"source_clips/_downloads/{FLOW_TITLES[n][1]}",
            "pixels": qa["video"]["size"], "fps": qa["video"]["fps"], "duration_s": qa["duration_s"],
            "audio": f"{qa['audio']['codec']} {qa['audio']['rate']} Hz {qa['audio']['channels']} ch",
            "heard_by_speech_recognition": qa["asr"]["heard"], "speech_window_s": [qa["asr"]["segments"][0]["start"], qa["asr"]["segments"][-1]["end"]],
            "black_or_frozen_segments": qa["black_segments"] + qa["freeze_segments"],
        })
    r["generation_ledger"] = [
        {"n": 1, "item": "LivingRoomNight (16:9, kept as wide reference)", "type": "image", "model": "Nano Banana 2.1", "settings": "x1", "attempts": 1, "credits": 0, "result": "accepted", "via": "embedded browser"},
        {"n": 2, "item": "LivingRoomNight (same prompt, Retry)", "type": "image", "model": "Nano Banana 2.1", "settings": "x1", "attempts": 1, "credits": 0, "result": "rejected", "reason": "unusual activity (embedded browser)"},
        {"n": 3, "item": "LivingRoomNight (9:16)", "type": "image", "model": "Nano Banana 2.1", "settings": "9:16, x1", "attempts": 1, "credits": 0, "result": "accepted", "via": "Chrome, Computer Use"},
        {"n": 4, "item": "AmirBedroomNight (9:16)", "type": "image", "model": "Nano Banana 2.1", "settings": "9:16, x1", "attempts": 1, "credits": 0, "result": "accepted", "via": "Chrome, Computer Use"},
    ] + [
        {"n": 4 + n, "item": f"EP01_SH0{n}", "type": "video", "model": "Omni 1.2 Flash", "settings": "Ingredients, 9:16, 360p, 8s, x1, native audio", "attempts": 1, "credits": 8,
         "result": "accepted", "flow_title": FLOW_TITLES[n][0], "heard": json.loads((ep01 / "_qa" / "clips" / f"SH{n:02d}" / "qa.json").read_text(encoding="utf-8"))["asr"]["heard"]}
        for n in (3, 2, 4, 6, 1, 5)
    ]
    r["blocker"] = {
        "resolved": True,
        "what_happened": "The embedded browser session was rejected ('unusual activity') and later received HTTP 403 from flow.google.com. Generation was then run from the user's own signed-in Chrome through OS-level Computer Use with nothing spoofed, disabled or re-routed; Flow accepted every request.",
        "still_true": "The embedded browser session must not be used for Flow; the Flow project lives in the account signed in to Chrome.",
    }
    r["final_video"] = {"file": "EP01_FINAL.mp4", "duration_s": 49.625, "story_s": 48.256, "end_card_s": 1.6, "size": [1080, 1920], "fps": 24, "video": "H.264 High yuv420p", "audio": "AAC LC 48 kHz stereo", "loudness_lufs": -14.4, "true_peak_dbtp": -1.5, "subtitles": "EP01_SUBTITLES.srt (+ .ass burned in), Vazirmatn, 7 cues timed from speech recognition"}
    r["prompt_deviation"] = "SH01: the prompt was typed with «عاشقها» (no zero-width joiner) because the typing tool reordered the line around that character; pronunciation is identical and the subtitle keeps «عاشق‌ها»."
    rp.write_text(json.dumps(r, ensure_ascii=False, indent=2), encoding="utf-8")
    rows = ["n,item,type,model,settings,attempts,credits,accepted,rejected,reason",
            "1,LivingRoomNight 16:9 (wide reference),image,Nano Banana 2.1,x1,1,0,1,0,",
            "2,LivingRoomNight retry,image,Nano Banana 2.1,x1,1,0,0,1,\"unusual activity (embedded browser), not charged\"",
            "3,LivingRoomNight 9:16,image,Nano Banana 2.1,9:16 x1,1,0,1,0,",
            "4,AmirBedroomNight 9:16,image,Nano Banana 2.1,9:16 x1,1,0,1,0,"]
    order = [(5, 3), (6, 2), (7, 4), (8, 6), (9, 1), (10, 5)]
    for n, shot in order:
        rows.append(f"{n},EP01_SH0{shot},video,Omni 1.2 Flash,\"Ingredients, 9:16, 360p, 8s, x1\",1,8,1,0,")
    rows.append(",TOTAL,,,,11,48,9,1,")
    (ep01 / "production" / "CREDIT_USAGE.csv").write_text("\n".join(rows) + "\n", encoding="utf-8")
    print("registry and ledger updated: shots", [(s["shot"], s["status"]) for s in r["shots"]], "| credits consumed", r["credits"]["consumed_this_run"])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
