import os
import json
import wave
import subprocess
import numpy as np
import cv2
from PIL import Image

OUT_CHAR_DIR = r"c:\Users\AMAN\Desktop\edits\assets\character"
os.makedirs(OUT_CHAR_DIR, exist_ok=True)

BRAIN = r"C:\Users\AMAN\.gemini\antigravity\brain\4d5d6716-5814-4a00-a617-1c33606aa26f"
POSES = {
    "pose_relaxed.png": r"c:\Users\AMAN\Desktop\edits\assets\primary\scene-01-shot-01.png",
    "pose_three_quarter.png": r"c:\Users\AMAN\Desktop\edits\assets\variations\three-quarter.png",
    "pose_scroll.png": os.path.join(BRAIN, "character_scrolling_phone_portrait_v2_1797071424215.jpg"),
    "pose_surprised.png": os.path.join(BRAIN, "character_surprised_phone_1797071405361.jpg"),
    "pose_pointing.png": os.path.join(BRAIN, "character_pointing_portrait_1797071427156.jpg"),
    "pose_explaining.png": os.path.join(BRAIN, "character_explaining_pose_v2_1797071427904.jpg"),
    "pose_serious.png": os.path.join(BRAIN, "character_portrait_trustworthy_21plus_1797071416288.jpg"),
    "pose_confident.png": os.path.join(BRAIN, "character_confident_pose_v2_1797071426173.jpg"),
}


def cutout_solid_bg(src_path, dst_path):
    bgr = cv2.imread(src_path, cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(src_path)
    h, w = bgr.shape[:2]

    # Sample top-left & top-right corner patches to estimate solid background color
    corners = np.vstack([
        bgr[0:15, 0:15].reshape(-1, 3),
        bgr[0:15, w - 15:w].reshape(-1, 3),
    ])
    bg_color = np.median(corners, axis=0).astype(np.float32)

    # Color distance in Lab space for perceptual separation from dark outlines & dark hair
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    bg_patch = np.uint8([[bg_color]])
    bg_lab = cv2.cvtColor(bg_patch, cv2.COLOR_BGR2LAB).astype(np.float32)[0, 0]

    dist = np.linalg.norm(lab - bg_lab, axis=2)

    # Connected-component flood fill starting from border pixels that match background
    # Because the character has bold dark outlines, flood-fill never leaks inside!
    bg_candidate = (dist < 18.0).astype(np.uint8)
    mask = np.zeros((h + 2, w + 2), np.uint8)
    # Flood from top-left, top-right, left-mid, right-mid
    seeds = [(2, 2), (w - 3, 2), (2, h // 2), (w - 3, h // 2)]
    ff_img = (bg_candidate * 255).copy()
    bg_mask = np.zeros((h, w), dtype=np.uint8)

    num_labels, labels = cv2.connectedComponents(bg_candidate, connectivity=4)
    border_labels = set()
    border_labels.update(labels[0, :].tolist())
    border_labels.update(labels[h - 1, :].tolist())
    border_labels.update(labels[:, 0].tolist())
    border_labels.update(labels[:, w - 1].tolist())
    border_labels.discard(0)

    for lbl in border_labels:
        bg_mask[labels == lbl] = 255

    # Also remove any small enclosed purple background pockets (e.g., under arms)
    for lbl in range(1, num_labels):
        if lbl in border_labels:
            continue
        comp = labels == lbl
        if np.median(dist[comp]) < 11.0:
            bg_mask[comp] = 255

    # Foreground mask = inverse of background
    fg = 255 - bg_mask

    # Soft anti-aliased edge feathering (1px) to remove any jagged edge
    fg_float = fg.astype(np.float32) / 255.0
    # Erode 1px slightly on border & gaussian blur alpha slightly for crisp anti-aliasing
    kernel = np.ones((3, 3), np.uint8)
    eroded = cv2.erode(fg, kernel, iterations=1)
    edge_band = (fg > 0) & (eroded == 0)
    # In the 1px transition band, use perceptual distance to modulate alpha smoothly
    edge_alpha = np.clip((dist - 10.0) / 14.0, 0.0, 1.0)
    alpha = fg_float.copy()
    alpha[edge_band] = np.minimum(alpha[edge_band], edge_alpha[edge_band])
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0.6)
    alpha = np.where(fg == 0, 0.0, alpha)

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    rgba = np.dstack([rgb, (alpha * 255).astype(np.uint8)])

    # Trim empty side/top margins slightly? Keep full 3:4 framing consistent so poses align!
    Image.fromarray(rgba, mode="RGBA").save(dst_path)
    fg_pct = (fg > 0).mean() * 100
    print(f"Saved {os.path.basename(dst_path)} ({w}x{h}, fg={fg_pct:.1f}%)")


def build_voice_envelope():
    voice_mp3 = r"c:\Users\AMAN\Desktop\edits\References\angel_one_dra_voiceover.mp3"
    tmp_wav = r"c:\Users\AMAN\Desktop\edits\analysis\voice_mono_env.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-i", voice_mp3, "-ac", "1", "-ar", "16000", tmp_wav],
        check=True,
        capture_output=True,
    )
    with wave.open(tmp_wav, "rb") as wf:
        sr = wf.getframerate()
        frames = wf.readframes(wf.getnframes())
    samples = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    os.remove(tmp_wav)

    fps = 30
    total_frames = int(np.ceil(47.5 * fps))
    hop = sr // fps
    env = []
    for f in range(total_frames):
        s0 = f * hop
        s1 = s0 + hop
        if s0 >= len(samples):
            env.append(0.0)
        else:
            chunk = samples[s0 : min(s1, len(samples))]
            rms = float(np.sqrt(np.mean(chunk ** 2)))
            env.append(round(min(1.0, rms * 5.2), 4))

    out_json = r"c:\Users\AMAN\Desktop\edits\analysis\voice_envelope.json"
    with open(out_json, "w", encoding="utf-8") as fp:
        json.dump({"fps": fps, "frames": env}, fp)
    print(f"Saved voice_envelope.json ({len(env)} frames)")


if __name__ == "__main__":
    for name, src in POSES.items():
        cutout_solid_bg(src, os.path.join(OUT_CHAR_DIR, name))
    build_voice_envelope()
