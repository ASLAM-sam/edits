import os
import json
import subprocess

ROOT = r"c:\Users\AMAN\Desktop\edits"
VOICE_MP3 = os.path.join(ROOT, "References", "angel_one_dra_voiceover.mp3")
BGM_WAV = os.path.join(ROOT, "assets", "audio", "bgm_tech_upbeat.wav")
OUT_WAV = os.path.join(ROOT, "assets", "audio", "master_mix_v2.wav")
HISTORY_JSON = os.path.join(ROOT, "sfx_usage_history.json")
SR = 44100
TOTAL_DUR = 45.8  # 43.73s voiceover + clean 2.0s breathing CTA outro

# Curated non-repeating SFX selections from asset_library.json (References/1000+PRO SFX)
SFX_EVENTS = [
    {"ts": 0.02,  "trim": 0.70, "vol": 0.34, "moment": "Frame 0 headline slam whoosh",     "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/Fast whoosh.wav"},
    {"ts": 0.14,  "trim": 0.75, "vol": 0.24, "moment": "Opening phone scroll",            "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/mouse-clicks-and-scrolling-54931.mp3"},
    {"ts": 0.94,  "trim": 0.70, "vol": 0.30, "moment": "Hook look-at-camera after Sun bhai", "path": "References/1000+PRO SFX/1000+PRO SFX/UI SFX/ES_Scifi Hit, Small, Futuristic, Variations - Epidemic Sound.mp3"},
    {"ts": 4.82,  "trim": 0.75, "vol": 0.30, "moment": "Hook to Opportunity transition",   "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/Cool whoosh.wav"},
    {"ts": 7.12,  "trim": 0.85, "vol": 0.34, "moment": "Angel One official logo reveal",   "path": "References/1000+PRO SFX/1000+PRO SFX/SaaS SFX/8. Bleep Bloop.wav"},
    {"ts": 11.35, "trim": 1.10, "vol": 0.32, "moment": "₹150 eligible referral reward sparkle", "path": "References/1000+PRO SFX/1000+PRO SFX/UI SFX/ES_Success, Reward, Bright, Happy Twinkle, Short - Epidemic Sound.mp3"},
    {"ts": 11.86, "trim": 0.85, "vol": 0.32, "moment": "₹150 coin burst cash ding",       "path": "References/1000+PRO SFX/1000+PRO SFX/450 Cinematic SFX/mix/dragon-studio-cash-register-kaching-376867.mp3"},
    {"ts": 14.55, "trim": 0.75, "vol": 0.30, "moment": "₹100 friend referral bonus pop",   "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/ui-pop-up-14-197900.mp3"},
    {"ts": 14.62, "trim": 0.90, "vol": 0.30, "moment": "₹100 coin burst ding bell",       "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/memes/Done Bell.mp3"},
    {"ts": 16.15, "trim": 0.85, "vol": 0.30, "moment": "Process scene transition sweep",   "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/Swoosh 2.wav"},
    {"ts": 17.68, "trim": 0.55, "vol": 0.32, "moment": "Phone interaction — Refer",        "path": "References/1000+PRO SFX/1000+PRO SFX/UI SFX/ES_Select, Smartphone, Short 01 - Epidemic Sound.mp3"},
    {"ts": 19.25, "trim": 0.50, "vol": 0.34, "moment": "Account opening UI tap",           "path": "References/1000+PRO SFX/1000+PRO SFX/SaaS SFX/5. Click.mp3"},
    {"ts": 21.15, "trim": 0.65, "vol": 0.35, "moment": "Eligibility verification pop",     "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/bubble-pop-293342.mp3"},
    {"ts": 25.18, "trim": 0.85, "vol": 0.28, "moment": "Friends referral network sweep",   "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/Cool whoosh.wav"},
    {"ts": 29.75, "trim": 1.20, "vol": 0.26, "moment": "Upcoming opportunities riser",     "path": "References/1000+PRO SFX/1000+PRO SFX/SaaS SFX/1. Riser.mp3"},
    {"ts": 37.82, "trim": 0.90, "vol": 0.42, "moment": "Instagram DM 'REFER' notification","path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/notification-ping-372479.mp3"},
    {"ts": 40.42, "trim": 0.70, "vol": 0.34, "moment": "Final tagline card pop",           "path": "References/1000+PRO SFX/1000+PRO SFX/336 SFX/MIX/ui-pop-up-15-197897.mp3"},
]


def mix_v2():
    inputs = ["-i", VOICE_MP3, "-i", BGM_WAV]
    filter_parts = [
        f"[0:a]aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo,apad=whole_dur={TOTAL_DUR}[voice_raw]",
        "[voice_raw]asplit=2[voice_sc][voice_mix]",
        f"[1:a]atrim=0:{TOTAL_DUR},afade=t=out:st={TOTAL_DUR - 2.2}:d=2.2,aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo,volume=0.36[bgm_base]",
        "[bgm_base][voice_sc]sidechaincompress=threshold=0.022:ratio=7:attack=15:release=240:makeup=1[bgm_ducked]",
    ]

    sfx_labels = []
    for idx, ev in enumerate(SFX_EVENTS):
        full_p = os.path.join(ROOT, ev["path"])
        if not os.path.exists(full_p):
            raise FileNotFoundError(f"Missing SFX: {full_p}")
        inputs.extend(["-i", full_p])
        in_idx = idx + 2
        ms = int(round(ev["ts"] * 1000))
        trim_d = ev["trim"]
        vol = ev["vol"]
        lbl = f"sfx{idx}"
        # Trim cleanly, short fade out so zero clicks, convert to stereo 44.1k, delay to exact timestamp
        fade_st = max(0.05, trim_d - 0.12)
        filter_parts.append(
            f"[{in_idx}:a]atrim=0:{trim_d},afade=t=out:st={fade_st}:d=0.12,"
            f"aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo,"
            f"adelay={ms}|{ms},volume={vol}[{lbl}]"
        )
        sfx_labels.append(f"[{lbl}]")

    all_mix = "[voice_mix][bgm_ducked]" + "".join(sfx_labels)
    n_inputs = 2 + len(SFX_EVENTS)
    filter_parts.append(f"{all_mix}amix=inputs={n_inputs}:duration=first:normalize=0[pre_norm]")
    filter_parts.append("[pre_norm]loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json[master]")

    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[master]",
        "-t", str(TOTAL_DUR),
        "-c:a", "pcm_s16le",
        OUT_WAV,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg V2 mix failed:\n{res.stderr}")
    print("Mixed V2 master audio:", OUT_WAV)
    lines = res.stderr.splitlines()
    for i, line in enumerate(lines):
        if '"input_i"' in line:
            print("\n".join(lines[max(0, i - 1) : i + 13]))
            break

    # Save sfx_usage_history.json
    history = {
        "projects": [
            {
                "project": "angel_one_referral_v2",
                "output": "output/angel_one_referral_v2.mp4",
                "duration_sec": TOTAL_DUR,
                "sfx_used": SFX_EVENTS,
            }
        ]
    }
    with open(HISTORY_JSON, "w", encoding="utf-8") as fp:
        json.dump(history, fp, indent=2)
    print("Updated sfx_usage_history.json with", len(SFX_EVENTS), "events")


if __name__ == "__main__":
    mix_v2()
