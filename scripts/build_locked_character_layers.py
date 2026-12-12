import shutil
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(r"c:\Users\AMAN\Desktop\edits")
MASTER_SRC = ROOT / "assets" / "character_master" / "poses" / "01_front_neutral.png"
POSES_SRC = ROOT / "assets" / "character_master" / "poses"

CHAR_DIR = ROOT / "assets" / "character"
LAYERS_DIR = CHAR_DIR / "layers"
POSES_OUT = LAYERS_DIR / "poses"
PUBLIC_LAYERS = ROOT / "tools" / "remotion-studio" / "public" / "character_layers"

# Calibrated 864x1152 colors matching hero master.png
INK = (26, 21, 27, 255)        # #1A151B
SKIN = (224, 164, 123, 255)    # #E0A47B
EYELID = (223, 159, 117, 255)  # #DF9F75
SHADOW = (196, 128, 88, 255)   # #C48058
INNER = (89, 34, 42, 255)      # #59222A
TONGUE = (204, 110, 114, 255)  # #CC6E72
TEETH = (249, 237, 230, 255)   # #F9EDE6


def clean_skin_patch(arr: np.ndarray, cx: int, cy: int, rx: int, ry: int) -> np.ndarray:
    """Cleanly interpolate skin over facial features (mouth / open eyes / brows) for reusable layers."""
    out = arr.copy()
    rgb = out[:, :, :3].astype(np.float32)
    h, w = rgb.shape[:2]
    y0, y1 = max(0, cy - ry), min(h, cy + ry + 1)
    x0, x1 = max(0, cx - rx), min(w, cx + rx + 1)
    yy, xx = np.ogrid[y0:y1, x0:x1]
    dist = np.sqrt(((xx - cx) / float(rx)) ** 2 + ((yy - cy) / float(ry)) ** 2)
    m = np.clip((1.0 - dist) * 3.8, 0.0, 1.0)[:, :, None]

    fill = rgb[y0:y1, x0:x1].copy()
    for r_idx, y in enumerate(range(y0, y1)):
        l_col = rgb[y, max(0, x0 - 6) : x0 - 1].mean(axis=0)
        r_col = rgb[y, x1 + 1 : min(w, x1 + 6)].mean(axis=0)
        for c_idx in range(x1 - x0):
            t = c_idx / max(1, (x1 - x0 - 1))
            fill[r_idx, c_idx] = l_col * (1.0 - t) + r_col * t

    rgb[y0:y1, x0:x1] = rgb[y0:y1, x0:x1] * (1.0 - m) + fill * m
    out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    return out


def save_masked(arr: np.ndarray, mask: np.ndarray, out_path: Path):
    res = arr.copy()
    res[:, :, 3] = np.minimum(res[:, :, 3], mask)
    Image.fromarray(res, mode="RGBA").save(out_path)


def draw_rhubarb_mouths(out_dir: Path):
    """Render 9 transparent 864x1152 mouth PNGs (X, A-H) matched pixel-for-pixel to master.png."""
    cx, cy = 432, 354

    def blank():
        im = Image.new("RGBA", (864, 1152), (0, 0, 0, 0))
        return im, ImageDraw.Draw(im)

    # X: Neutral closed resting mouth
    im, d = blank()
    d.line([(cx - 15, cy), (cx, cy + 2), (cx + 15, cy)], fill=INK, width=3, joint="curve")
    d.line([(cx - 5, cy + 8), (cx, cy + 9), (cx + 5, cy + 8)], fill=SHADOW, width=2)
    im.save(out_dir / "mouth_X.png")

    # A: Closed lips (M / B / P)
    im, d = blank()
    d.line([(cx - 18, cy + 1), (cx, cy + 2), (cx + 18, cy + 1)], fill=INK, width=4, joint="curve")
    d.line([(cx - 19, cy - 1), (cx - 16, cy + 3)], fill=INK, width=2)
    d.line([(cx + 19, cy - 1), (cx + 16, cy + 3)], fill=INK, width=2)
    im.save(out_dir / "mouth_A.png")

    # B: Clenched / K / S / T / teeth narrow
    im, d = blank()
    poly = [(cx - 19, cy - 2), (cx, cy - 4), (cx + 19, cy - 2), (cx + 15, cy + 8), (cx, cy + 9), (cx - 15, cy + 8)]
    d.polygon(poly, fill=TEETH, outline=INK, width=3)
    d.line([(cx - 5, cy + 14), (cx + 5, cy + 14)], fill=SHADOW, width=2)
    im.save(out_dir / "mouth_B.png")

    # C: Medium open vowel (Eh / Ah transition)
    im, d = blank()
    poly = [(cx - 16, cy - 2), (cx, cy - 4), (cx + 16, cy - 2), (cx + 14, cy + 10), (cx, cy + 11), (cx - 14, cy + 10)]
    d.polygon(poly, fill=INNER, outline=INK, width=3)
    d.polygon([(cx - 12, cy - 1), (cx + 12, cy - 1), (cx + 10, cy + 3), (cx - 10, cy + 3)], fill=TEETH)
    d.ellipse([cx - 8, cy + 5, cx + 8, cy + 10], fill=TONGUE)
    im.save(out_dir / "mouth_C.png")

    # D: Wide open Ah vowel
    im, d = blank()
    poly = [(cx - 22, cy - 4), (cx, cy - 6), (cx + 22, cy - 4), (cx + 19, cy + 17), (cx, cy + 19), (cx - 19, cy + 17)]
    d.polygon(poly, fill=INNER, outline=INK, width=3)
    d.polygon([(cx - 17, cy - 3), (cx + 17, cy - 3), (cx + 15, cy + 3), (cx - 15, cy + 3)], fill=TEETH)
    d.ellipse([cx - 12, cy + 9, cx + 12, cy + 17], fill=TONGUE)
    d.line([(cx - 6, cy + 23), (cx + 6, cy + 23)], fill=SHADOW, width=2)
    im.save(out_dir / "mouth_D.png")

    # E: Rounded-wide mid vowel (Oh/Er)
    im, d = blank()
    d.rounded_rectangle([cx - 15, cy - 4, cx + 15, cy + 12], radius=7, fill=INNER, outline=INK, width=3)
    d.rectangle([cx - 10, cy - 2, cx + 10, cy + 2], fill=TEETH)
    d.ellipse([cx - 7, cy + 5, cx + 7, cy + 10], fill=TONGUE)
    im.save(out_dir / "mouth_E.png")

    # F: Tight puckered O / Oo / W
    im, d = blank()
    d.ellipse([cx - 9, cy - 5, cx + 9, cy + 13], fill=INNER, outline=INK, width=3)
    d.ellipse([cx - 5, cy + 6, cx + 5, cy + 11], fill=TONGUE)
    d.line([(cx - 4, cy + 17), (cx + 4, cy + 17)], fill=SHADOW, width=2)
    im.save(out_dir / "mouth_F.png")

    # G: Upper teeth touching lower lip (F / V)
    im, d = blank()
    d.polygon([(cx - 16, cy - 2), (cx + 16, cy - 2), (cx + 14, cy + 4), (cx - 14, cy + 4)], fill=TEETH, outline=INK, width=2)
    d.line([(cx - 14, cy + 7), (cx, cy + 9), (cx + 14, cy + 7)], fill=INK, width=3)
    im.save(out_dir / "mouth_G.png")

    # H: Tall L / wide open smile-open
    im, d = blank()
    poly = [(cx - 19, cy - 4), (cx, cy - 6), (cx + 19, cy - 4), (cx + 17, cy + 14), (cx, cy + 16), (cx - 17, cy + 14)]
    d.polygon(poly, fill=INNER, outline=INK, width=3)
    d.polygon([(cx - 15, cy - 3), (cx + 15, cy - 3), (cx + 13, cy + 2), (cx - 13, cy + 2)], fill=TEETH)
    d.ellipse([cx - 10, cy + 6, cx + 10, cy + 14], fill=TONGUE)
    im.save(out_dir / "mouth_H.png")


def main():
    LAYERS_DIR.mkdir(parents=True, exist_ok=True)
    POSES_OUT.mkdir(parents=True, exist_ok=True)
    PUBLIC_LAYERS.mkdir(parents=True, exist_ok=True)
    (PUBLIC_LAYERS / "poses").mkdir(parents=True, exist_ok=True)

    # 1. Save canonical master.png
    master_im = Image.open(MASTER_SRC).convert("RGBA")
    master_im.save(CHAR_DIR / "master.png")
    arr = np.array(master_im)
    h, w = arr.shape[:2]

    # Helper masks
    def rect_mask(x1, y1, x2, y2, feather=3):
        m = np.zeros((h, w), dtype=np.float32)
        m[y1:y2, x1:x2] = 255.0
        if feather > 0:
            m = cv2.GaussianBlur(m, (feather | 1, feather | 1), feather * 0.35)
        return m.astype(np.uint8)

    def ell_mask(cx, cy, rx, ry, feather=3):
        m = np.zeros((h, w), dtype=np.uint8)
        cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 255, -1)
        if feather > 0:
            m = cv2.GaussianBlur(m, (feather | 1, feather | 1), feather * 0.35)
        return m

    # 2. Split body & head-base cleanly (cut neatly along chin/jaw y=396..410 feather so head pivots cleanly without torso seam!)
    body_m = rect_mask(0, 398, w, h, feather=5)
    save_masked(arr, body_m, LAYERS_DIR / "body.png")

    # Head layer: full face + ears + clean chin-patched mouth ONLY (keeps original ultra-crisp eyes & brows intact!)
    head_base = clean_skin_patch(arr, 432, 352, 36, 15)
    head_m = rect_mask(250, 60, 614, 412, feather=5)

    # Separate crisp hair silhouette (includes full bangs tips down to y=252)
    hair_m = np.zeros((h, w), dtype=np.uint8)
    hair_m[60:255, 250:614] = 255
    skin_diff = np.linalg.norm(arr[:, :, :3].astype(np.float32) - np.array([224, 164, 123]), axis=2)
    hair_m[(np.arange(h)[:, None] > 168) & (skin_diff < 52)] = 0
    hair_m = cv2.GaussianBlur(hair_m, (3, 3), 0.7)
    save_masked(arr, hair_m, LAYERS_DIR / "hair.png")

    # Head layer includes face skin, jawline, ears, brows & eyes (hair sits cleanly on top!)
    save_masked(head_base, head_m, LAYERS_DIR / "head.png")

    # 3. Eyes Open, Eyes Closed (covers eye+lash cleanly with zero ghosting), Eyebrows
    eyes_m = np.maximum(ell_mask(384, 272, 28, 16, 3), ell_mask(480, 272, 28, 16, 3))
    save_masked(arr, eyes_m, LAYERS_DIR / "eyes_open.png")

    closed_im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cd = ImageDraw.Draw(closed_im)
    for ex in (384, 480):
        cd.ellipse([ex - 30, 255, ex + 30, 289], fill=EYELID)
        cd.line([(ex - 24, 273), (ex, 278), (ex + 24, 273)], fill=INK, width=4, joint="curve")
    closed_im.save(LAYERS_DIR / "eyes_closed.png")

    brows_m = np.maximum(ell_mask(384, 246, 28, 10, 3), ell_mask(480, 246, 28, 10, 3))
    save_masked(arr, brows_m, LAYERS_DIR / "eyebrows.png")

    # 4. Rhubarb 9 Mouth Shapes (mouth_X, mouth_A..H)
    draw_rhubarb_mouths(LAYERS_DIR)

    # 5. Pre-drawn hand/gesture pose BODY layers (keeps locked head/hair clean on top, strips any tiny ear/hair sliver)
    pose_files = {
        "pose_pockets": POSES_SRC / "01_front_neutral.png",
        "pose_presenting": POSES_SRC / "13_one_hand_presenting.png",
        "pose_pointing": POSES_SRC / "14_pointing_gesture.png",
        "pose_both_hands": POSES_SRC / "15_both_hands_explaining.png",
        "pose_phone_scroll": POSES_SRC / "12_looking_at_phone.png",
        "pose_phone_hold": POSES_SRC / "16_phone_holding_pose.png",
        "pose_waving": POSES_SRC / "17_final_waving_pose.png",
        "pose_excited": POSES_SRC / "05_excited.png",
    }
    for p_name, p_src in pose_files.items():
        if not p_src.exists():
            continue
        p_arr = np.array(Image.open(p_src).convert("RGBA"))
        p_body_m = np.full((h, w), 255, dtype=np.uint8)
        p_body_m[0:402, 260:604] = 0
        # Keep only the main connected torso+arms component (drops tiny stray edge artifacts)
        fg_bin = ((p_arr[:, :, 3] > 30) & (p_body_m > 128)).astype(np.uint8)
        n_cc, cc_lbls, cc_stats, _ = cv2.connectedComponentsWithStats(fg_bin, connectivity=8)
        clean_mask = np.zeros((h, w), dtype=np.uint8)
        for lbl in range(1, n_cc):
            if cc_stats[lbl, cv2.CC_STAT_AREA] >= 1200:
                clean_mask[cc_lbls == lbl] = 255
        clean_mask = cv2.GaussianBlur(clean_mask, (5, 5), 1.0)
        save_masked(p_arr, clean_mask, POSES_OUT / f"{p_name}.png")

    # 6. Mirror layers into Remotion public/character_layers/
    for f in LAYERS_DIR.glob("*.png"):
        shutil.copy2(f, PUBLIC_LAYERS / f.name)
    for f in POSES_OUT.glob("*.png"):
        shutil.copy2(f, PUBLIC_LAYERS / "poses" / f.name)
    shutil.copy2(CHAR_DIR / "master.png", PUBLIC_LAYERS / "master.png")

    print("Locked character master.png and split layers built successfully!")


if __name__ == "__main__":
    main()
