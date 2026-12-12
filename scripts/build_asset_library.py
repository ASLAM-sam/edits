import os
import json
import wave
import contextlib
import subprocess

ROOT = r"c:\Users\AMAN\Desktop\edits"
SFX_ROOT = os.path.join(ROOT, "References", "1000+PRO SFX", "1000+PRO SFX")
LIB_PATH = os.path.join(ROOT, "asset_library.json")

SKIP_DIRS = {"gun sfx", "horror & tension", "memes", "memes & games sfx", "faaaaaah"}

CATEGORY_RULES = [
    (["ui sfx", "saas sfx", "buttons", "clicks", "digital hud"], "ui_interaction", ["ui", "click", "tap", "digital", "clean"], ["informative", "process", "phone"]),
    (["bells", "chime", "ding", "notification", "coin", "pop"], "notification_reward", ["pop", "chime", "reward", "notification", "alert"], ["excited", "reward", "dm_cta", "logo_reveal"]),
    (["whoosh", "swoosh", "swishes", "transition"], "transition_sweep", ["whoosh", "swoosh", "transition", "swipe"], ["hook", "transition", "energetic"]),
    (["riser"], "riser_build", ["riser", "build", "anticipation"], ["hook", "anticipation", "reveal"]),
    (["hits", "impact", "sub drop", "subdrop"], "impact_hit", ["impact", "hit", "bass", "punch"], ["hook", "surprise", "reveal"]),
    (["camera"], "camera_shutter", ["camera", "shutter", "snap"], ["reveal", "hook"]),
]


def get_audio_duration(path):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".wav":
        try:
            with contextlib.closing(wave.open(path, "rb")) as wf:
                frames = wf.getnframes()
                rate = wf.getframerate()
                if rate > 0:
                    return round(frames / float(rate), 3)
        except Exception:
            pass
    try:
        res = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
            capture_output=True, text=True, timeout=4
        )
        val = res.stdout.strip()
        if val:
            return round(float(val), 3)
    except Exception:
        pass
    return None


def classify_sfx(rel_path):
    low = rel_path.lower()
    for skip in SKIP_DIRS:
        if skip in low:
            return None
    for keys, sfx_type, tags, emotions in CATEGORY_RULES:
        if any(k in low for k in keys):
            return sfx_type, tags, emotions
    return "general_sfx", ["sfx", "promo"], ["general"]


def build_library():
    entries = []
    if os.path.exists(SFX_ROOT):
        for dirpath, _, filenames in os.walk(SFX_ROOT):
            for fn in sorted(filenames):
                ext = os.path.splitext(fn)[1].lower()
                if ext not in {".wav", ".mp3", ".ogg", ".m4a"}:
                    continue
                full = os.path.join(dirpath, fn)
                rel = os.path.relpath(full, ROOT).replace("\\", "/")
                cls = classify_sfx(rel)
                if cls is None:
                    continue
                sfx_type, tags, emotions = cls
                size = os.path.getsize(full)
                # Fast wav header duration; probe others only when small focused count or wav
                dur = get_audio_duration(full) if ext == ".wav" else None
                entries.append({
                    "id": os.path.splitext(fn)[0].lower().replace(" ", "_")[:48],
                    "filename": fn,
                    "path": rel,
                    "type": sfx_type,
                    "tags": tags,
                    "suitable_usage": f"{sfx_type.replace('_', ' ')} ({os.path.basename(dirpath)})",
                    "duration_sec": dur,
                    "size_bytes": size,
                    "quality": "studio" if ext == ".wav" else "compressed",
                    "best_emotions": emotions,
                })

    # Also catalog brand, music, and character assets
    extra_assets = [
        {
            "id": "angel_one_official_logo",
            "filename": "angel-one-logo.png",
            "path": "assets/brand/angel-one-logo.png",
            "type": "brand_logo",
            "tags": ["angel one", "official", "logo", "transparent"],
            "suitable_usage": "Official Angel One brand reveal",
            "duration_sec": None,
            "size_bytes": os.path.getsize(os.path.join(ROOT, "assets/brand/angel-one-logo.png")) if os.path.exists(os.path.join(ROOT, "assets/brand/angel-one-logo.png")) else 0,
            "quality": "high",
            "best_emotions": ["confident", "trustworthy"],
        },
        {
            "id": "bgm_tech_upbeat_v1",
            "filename": "bgm_tech_upbeat.wav",
            "path": "assets/audio/bgm_tech_upbeat.wav",
            "type": "background_music",
            "tags": ["electronic", "upbeat", "promo", "no-phonk", "116bpm"],
            "suitable_usage": "Youthful upbeat promotional underscore",
            "duration_sec": 47.5,
            "size_bytes": os.path.getsize(os.path.join(ROOT, "assets/audio/bgm_tech_upbeat.wav")) if os.path.exists(os.path.join(ROOT, "assets/audio/bgm_tech_upbeat.wav")) else 0,
            "quality": "studio",
            "best_emotions": ["playful", "optimistic", "energetic"],
        },
    ]

    library = {
        "version": 1,
        "total_assets": len(entries) + len(extra_assets),
        "sfx_count": len(entries),
        "assets": extra_assets + entries,
    }
    with open(LIB_PATH, "w", encoding="utf-8") as fp:
        json.dump(library, fp, indent=2)
    print(f"Built asset_library.json: {library['total_assets']} assets ({library['sfx_count']} SFX)")


if __name__ == "__main__":
    build_library()
