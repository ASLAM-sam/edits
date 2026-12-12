"""
Automated Character Animation & Lip-Sync Video Validator (tools/check_video.py)

Validates:
  (a) Head/hair outline frame-to-frame stability during idle (zero AI redraw boiling/jitter).
  (b) Mouth-region visual motion vs rendered AAC audio RMS loudness (catches frozen/static mouths).
  (c) Fixed CHARACTER_ANCHOR consistency across all scenes and scene transition boundaries.
  (d) Outputs 12 consecutive face frames during active speech as a contact sheet for visual review.
"""
import argparse
import json
import subprocess
import tempfile
import wave
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

DEFAULT_VIDEO = Path(r"c:\Users\AMAN\Desktop\edits\output\angel_one_referral_final.mp4")
REPORT_OUT = Path(r"c:\Users\AMAN\Desktop\edits\analysis\video_validation_report.json")
FACE_SHEET_OUT = Path(r"c:\Users\AMAN\Desktop\edits\output\validation_12frames_face.png")

# Locked head & mouth ROI on 1080x1920 frame calibrated to CHARACTER_ANCHOR = {x: 540, y: 1990, scale: 1.74}
# Character 540x720 * 1.74 = 939.6 x 1252.8 -> top_y = 1990 - 1252.8 = 737.2, left_x = 540 - 469.8 = 70.2
# In 864x1152 normalized coords: mouth = (432, 354) -> (540, 737.2 + 354/1152 * 1252.8) = (540, 1122)
# Hair crown = (432, 130) -> (540, 879)
HEAD_ROI = (375, 815, 705, 1215)   # x1, y1, x2, y2
HAIR_ROI = (395, 805, 685, 935)    # hair outline region for redraw-jitter / boiling check
MOUTH_ROI = (485, 1080, 595, 1165) # mouth box around (540, 1122)


def extract_wav_envelope(video_path: Path, fps: float, n_frames: int) -> np.ndarray:
    with tempfile.TemporaryDirectory() as td:
        wav_path = Path(td) / "extracted_16k.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(video_path), "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(wav_path)],
            check=True,
        )
        with wave.open(str(wav_path), "rb") as wf:
            sr = wf.getframerate()
            pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    db_per_frame = []
    spf = int(round(sr / fps))
    for f in range(n_frames):
        s0 = f * spf
        s1 = min(len(pcm), (f + 1) * spf)
        if s1 <= s0:
            db_per_frame.append(-90.0)
        else:
            rms = float(np.sqrt(np.mean(pcm[s0:s1] ** 2) + 1e-12))
            db_per_frame.append(20.0 * np.log10(rms + 1e-12))
    return np.array(db_per_frame, dtype=np.float32)


def find_head_skin_centroid(frame_bgr: np.ndarray):
    """Locate core face skin cluster inside locked head zone to verify anchor never shifts across scenes."""
    x1, y1, x2, y2 = HEAD_ROI
    roi = frame_bgr[y1:y2, x1:x2]
    rgb = cv2.cvtColor(roi, cv2.COLOR_BGR2RGB).astype(np.float32)
    dist = np.linalg.norm(rgb - np.array([224.0, 164.0, 123.0]), axis=2)
    mask = dist < 34.0
    ys, xs = np.where(mask)
    if len(xs) < 200:
        return None
    # Use 5th-95th percentile span so H.264 threshold grazing on ear lobes doesn't inject false width jitter
    iqr_w = float(np.percentile(xs, 95) - np.percentile(xs, 5))
    iqr_h = float(np.percentile(ys, 95) - np.percentile(ys, 5))
    return {
        "cx": round(float(x1 + xs.mean()), 2),
        "cy": round(float(y1 + ys.mean()), 2),
        "w": round(iqr_w, 2),
        "h": round(iqr_h, 2),
    }


def run_validation(video_path: Path):
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    # ffprobe check for zero A/V start offset
    probe = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,start_time,duration", "-of", "json", str(video_path)],
        text=True,
    )
    streams = json.loads(probe)["streams"]
    v_stream = next(s for s in streams if s["codec_type"] == "video")
    a_stream = next(s for s in streams if s["codec_type"] == "audio")
    av_offset = abs(float(v_stream["start_time"]) - float(a_stream["start_time"]))

    audio_db = extract_wav_envelope(video_path, fps, total_frames)

    frames_gray_mouth = []
    hair_diffs_idle = []
    anchor_samples = {}
    scene_probe_frames = [15, 105, 148, 165, 285, 333, 355, 455, 487, 520, 710, 758, 790, 1020, 1085, 1120, 1300, 1350]
    consecutive_12_frames = []
    speech_sheet_start = 228  # ~7.60s ("Angel One ka account refer kar")

    prev_hair = None
    prev_mouth = None
    hx1, hy1, hx2, hy2 = HAIR_ROI
    mx1, my1, mx2, my2 = MOUTH_ROI
    blue_purple_excess_samples = []
    last_frame_luma = 0.0

    idx = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break

        # Track last frame mean luma (no black end frame check)
        last_frame_luma = float(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY).mean())

        # Palette check on background/top bar/card strip (ignore tiny official white Angel One pill x=60..420, y=350..470)
        if idx in scene_probe_frames:
            sample = frame[500:760, 100:900]
            b, g, r = sample[:, :, 0].astype(np.int16), sample[:, :, 1].astype(np.int16), sample[:, :, 2].astype(np.int16)
            is_blue_or_purple = ((b - g) > 28) & (b > 65)
            blue_purple_excess_samples.append(float(is_blue_or_purple.mean()))

        hair_crop = cv2.cvtColor(frame[hy1:hy2, hx1:hx2], cv2.COLOR_BGR2GRAY).astype(np.float32)
        mouth_crop = cv2.cvtColor(frame[my1:my2, mx1:mx2], cv2.COLOR_BGR2GRAY).astype(np.float32)

        # (a) Idle jitter check during silence tail [1315..1368] (after voice ends)
        if 1315 <= idx <= 1368 and prev_hair is not None:
            hair_diffs_idle.append(float(np.abs(hair_crop - prev_hair).mean()))
        prev_hair = hair_crop

        # (b) Mouth motion series across video
        if prev_mouth is not None:
            frames_gray_mouth.append(float(np.abs(mouth_crop - prev_mouth).mean()))
        else:
            frames_gray_mouth.append(0.0)
        prev_mouth = mouth_crop

        # (c) Fixed character anchor sampling across all scenes & cut frames
        if idx in scene_probe_frames:
            anchor_samples[idx] = find_head_skin_centroid(frame)

        # (d) Save 12 consecutive frames for face lip-sync inspection
        if speech_sheet_start <= idx < speech_sheet_start + 12:
            face_crop = cv2.cvtColor(frame[805:1185, 360:720], cv2.COLOR_BGR2RGB)
            consecutive_12_frames.append((idx, face_crop, float(audio_db[idx]) if idx < len(audio_db) else -60.0))

        idx += 1
    cap.release()

    # Evaluate Check (a): Idle jitter / outline boiling
    idle_mean_diff = float(np.mean(hair_diffs_idle)) if hair_diffs_idle else 999.0
    idle_max_diff = float(np.max(hair_diffs_idle)) if hair_diffs_idle else 999.0
    jitter_passed = idle_mean_diff < 1.25 and idle_max_diff < 3.5

    # Evaluate Check (b): Mouth motion during speech (> -34 dBFS segments)
    mouth_arr = np.array(frames_gray_mouth[: len(audio_db)])
    # Check overlapping 0.40s (12-frame) windows of loud speech
    loud_windows = 0
    active_mouth_windows = 0
    max_frozen_speech_frames = 0
    cur_frozen = 0
    for f in range(len(mouth_arr)):
        is_loud = audio_db[f] > -30.0
        if is_loud:
            if mouth_arr[f] < 0.25:
                cur_frozen += 1
                max_frozen_speech_frames = max(max_frozen_speech_frames, cur_frozen)
            else:
                cur_frozen = 0
        else:
            cur_frozen = 0

    for start_f in range(0, len(mouth_arr) - 12, 6):
        win_db = float(np.mean(audio_db[start_f : start_f + 12]))
        if win_db > -28.0:
            loud_windows += 1
            win_motion = float(np.max(mouth_arr[start_f : start_f + 12]))
            if win_motion > 0.65:
                active_mouth_windows += 1

    speech_sync_ratio = active_mouth_windows / max(1, loud_windows)
    lipsync_passed = (loud_windows > 10) and (speech_sync_ratio >= 0.85) and (max_frozen_speech_frames <= 16)

    # Evaluate Check (c): Fixed character anchor across scenes
    valid_anchors = [v for v in anchor_samples.values() if v is not None]
    cxs = [v["cx"] for v in valid_anchors]
    cys = [v["cy"] for v in valid_anchors]
    ws = [v["w"] for v in valid_anchors]
    dx_span = float(max(cxs) - min(cxs)) if cxs else 999.0
    dy_span = float(max(cys) - min(cys)) if cys else 999.0
    dw_span = float(max(ws) - min(ws)) if ws else 999.0
    anchor_passed = len(valid_anchors) == len(scene_probe_frames) and dx_span <= 14.0 and dy_span <= 14.0 and dw_span <= 10.0

    # Save 12-frame face contact sheet (6x2)
    if len(consecutive_12_frames) == 12:
        cw, ch = 360, 380
        sheet = Image.new("RGB", (cw * 6 + 70, ch * 2 + 120), (6, 22, 16))
        draw = ImageDraw.Draw(sheet)
        draw.text((24, 18), f"12 CONSECUTIVE FRAMES (30fps) | frames {speech_sheet_start}..{speech_sheet_start+11} | ACTIVE AUDIO", fill=(255, 255, 255))
        for i_f, (fnum, fc, db_val) in enumerate(consecutive_12_frames):
            col = i_f % 6
            row = i_f // 6
            px = 20 + col * (cw + 10)
            py = 60 + row * (ch + 30)
            sheet.paste(Image.fromarray(fc), (px, py))
            draw.text((px + 8, py + ch - 24), f"f={fnum}  {db_val:.1f} dBFS", fill=(184, 255, 60))
        FACE_SHEET_OUT.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(FACE_SHEET_OUT)

    max_blue_purple_ratio = max(blue_purple_excess_samples) if blue_purple_excess_samples else 1.0
    no_blue_purple_passed = max_blue_purple_ratio < 0.005
    no_black_end_passed = last_frame_luma > 12.0

    report = {
        "video": str(video_path),
        "format": {"width": width, "height": height, "fps": fps, "frames": total_frames, "av_start_offset_sec": round(av_offset, 6)},
        "check_a_idle_jitter": {
            "passed": jitter_passed,
            "idle_hair_mean_diff": round(idle_mean_diff, 4),
            "idle_hair_max_diff": round(idle_max_diff, 4),
        },
        "check_b_lipsync_vs_audio": {
            "passed": lipsync_passed,
            "loud_speech_windows": loud_windows,
            "active_mouth_windows": active_mouth_windows,
            "speech_sync_ratio": round(speech_sync_ratio, 4),
            "max_consecutive_static_speech_frames": max_frozen_speech_frames,
        },
        "check_c_fixed_anchor": {
            "passed": anchor_passed,
            "sampled_frames": len(scene_probe_frames),
            "detected_faces": len(valid_anchors),
            "dx_span_px": round(dx_span, 2),
            "dy_span_px": round(dy_span, 2),
            "width_span_px": round(dw_span, 2),
        },
        "check_d_no_blue_purple_theme": {
            "passed": no_blue_purple_passed,
            "max_blue_purple_pixel_ratio": round(max_blue_purple_ratio, 5),
        },
        "check_e_no_black_end_frame": {
            "passed": no_black_end_passed,
            "last_frame_mean_luma": round(last_frame_luma, 2),
        },
        "all_checks_passed": bool(jitter_passed and lipsync_passed and anchor_passed and no_blue_purple_passed and no_black_end_passed and av_offset < 0.01),
        "face_contact_sheet": str(FACE_SHEET_OUT),
    }

    REPORT_OUT.parent.mkdir(parents=True, exist_ok=True)
    REPORT_OUT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    if not report["all_checks_passed"]:
        raise SystemExit(1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", type=Path, default=DEFAULT_VIDEO)
    args = ap.parse_args()
    run_validation(args.video)
