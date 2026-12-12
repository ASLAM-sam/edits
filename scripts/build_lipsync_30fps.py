import json
from pathlib import Path

ROOT = Path(r"c:\Users\AMAN\Desktop\edits")
RHUBARB_JSON = ROOT / "analysis" / "rhubarb_16k_cues.json"
OUT_ANALYSIS = ROOT / "analysis" / "mouth_frames_30fps.json"
OUT_PUBLIC = ROOT / "tools" / "remotion-studio" / "public" / "data" / "mouth_frames_30fps.json"

FPS = 30
TOTAL_FRAMES = 1374  # Matches 45.80s master_mix_v2.wav @ 30fps
MIN_HOLD_FRAMES = 2  # Enforce minimum 2-frame mouth hold to prevent flicker


def main():
    data = json.loads(RHUBARB_JSON.read_text(encoding="utf-8"))
    cues = data["mouthCues"]

    # Map every frame [0..TOTAL_FRAMES-1] to exact Rhubarb viseme (X during silence)
    frames = []
    for f in range(TOTAL_FRAMES):
        t = (f + 0.5) / FPS  # Sample center of frame
        vis = "X"
        for c in cues:
            if c["start"] <= t < c["end"]:
                vis = c["value"]
                break
        frames.append(vis)

    # Anti-flicker pass: merge single-frame isolated viseme blips (< 2 frames) into neighbor
    smoothed = list(frames)
    i = 0
    while i < len(smoothed):
        j = i
        while j < len(smoothed) and smoothed[j] == smoothed[i]:
            j += 1
        run_len = j - i
        if run_len < MIN_HOLD_FRAMES and smoothed[i] != "X":
            replacement = smoothed[i - 1] if i > 0 and smoothed[i - 1] != "X" else (smoothed[j] if j < len(smoothed) else "X")
            for k in range(i, j):
                smoothed[k] = replacement
        i = j

    # Bridge tiny 1-2 frame silence gaps mid-word so mouth doesn't slam shut between syllables
    final_frames = list(smoothed)
    i = 0
    while i < len(final_frames):
        j = i
        while j < len(final_frames) and final_frames[j] == final_frames[i]:
            j += 1
        run_len = j - i
        if final_frames[i] == "X" and run_len <= 3 and i > 0 and j < len(final_frames) and final_frames[i - 1] != "X" and final_frames[j] != "X":
            for k in range(i, j):
                final_frames[k] = "A"
        i = j

    payload = {
        "fps": FPS,
        "totalFrames": TOTAL_FRAMES,
        "sourceWav": "analysis/voice_16k_mono.wav",
        "cuesCount": len(cues),
        "frames": final_frames,
    }
    OUT_ANALYSIS.write_text(json.dumps(payload), encoding="utf-8")
    OUT_PUBLIC.write_text(json.dumps(payload), encoding="utf-8")

    non_x = sum(1 for v in final_frames if v != "X")
    switches = sum(1 for k in range(1, len(final_frames)) if final_frames[k] != final_frames[k - 1])
    print(f"30fps mouth timeline built: {TOTAL_FRAMES} frames, {non_x} active speech frames ({non_x/TOTAL_FRAMES*100:.1f}%), {switches} mouth swaps")


if __name__ == "__main__":
    main()
