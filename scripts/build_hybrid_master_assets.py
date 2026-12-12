import json
import shutil
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(r"c:\Users\AMAN\Desktop\edits")
BRAIN = Path(r"C:\Users\AMAN\.gemini\antigravity\brain\4d5d6716-5814-4a00-a617-1c33606aa26f")
MASTER = ROOT / "assets" / "character_master"
PUBLIC_CHAR = ROOT / "tools" / "remotion-studio" / "public" / "character_master"

SRC_MAP = {
    "01_front_neutral": ROOT / "assets" / "primary" / "scene-01-shot-01.png",
    "02_front_smiling": BRAIN / "teen_boy_anime_smiling_1797089461852.jpg",
    "03_front_talking": ROOT / "assets" / "character" / "pose_explaining.png",  # face talking mouth + pockets blend handled below
    "04_surprised": ROOT / "assets" / "character" / "pose_surprised.png",       # face swapped onto clean pockets torso below
    "05_excited": BRAIN / "teen_boy_excited_pose_1797089564311.jpg",
    "06_slightly_confused": BRAIN / "teen_boy_confused_anime_1797089466152.jpg",
    "07_relaxed_half_lidded": ROOT / "assets" / "character" / "pose_confident.png",  # confident smirk face on pockets torso
    "08_laughing": BRAIN / "teen_boy_laughing_anime_1797089462095.jpg",
    "09_serious_explaining": ROOT / "assets" / "character" / "pose_serious.png",
    "10_looking_left": BRAIN / "teen_boy_three_quarter_left_1797089562648.jpg",
    "11_looking_right": BRAIN / "teen_boy_anime_three_quarter_right_1797089470505.jpg",
    "12_looking_at_phone": ROOT / "assets" / "character" / "pose_scroll.png",
    "13_one_hand_presenting": ROOT / "assets" / "character" / "pose_explaining.png",
    "14_pointing_gesture": ROOT / "assets" / "character" / "pose_pointing.png",
    "15_both_hands_explaining": BRAIN / "teen_boy_explaining_pose_1797089468526.jpg",
    "16_phone_holding_pose": BRAIN / "teen_boy_anime_smiling_smartphone_1797089567893.jpg",
    "17_final_waving_pose": BRAIN / "teen_boy_anime_waving_1797089370426.jpg",
    "turn_05_side_right": BRAIN / "teen_boy_side_profile_right_1797089464803.jpg",
}


def cutout_purple_bg(src_path: Path) -> Image.Image:
    """Remove solid deep-purple backdrop with smooth speckle-free anti-aliased edge."""
    img = cv2.imread(str(src_path))
    img = cv2.resize(img, (864, 1152), interpolation=cv2.INTER_LANCZOS4)
    h, w = img.shape[:2]

    # Smooth image ONLY for mask threshold so JPEG speckles never cause ragged edges
    smooth = cv2.GaussianBlur(img, (5, 5), 1.0)
    corners = np.vstack([smooth[0:24, 0:24].reshape(-1, 3), smooth[0:24, w - 24 : w].reshape(-1, 3)])
    bg_med = np.median(corners, axis=0)
    diff = np.linalg.norm(smooth.astype(np.float32) - bg_med, axis=2)

    b, g, r = smooth[:, :, 0].astype(np.float32), smooth[:, :, 1].astype(np.float32), smooth[:, :, 2].astype(np.float32)
    is_purple = ((b - g) > 11) & ((r - g) > 3) & (diff < 42)
    is_bg = (diff < 24) | is_purple

    ff = is_bg.astype(np.uint8)
    cv_mask = np.zeros((h + 2, w + 2), np.uint8)

    seeds = []
    for x in range(0, w, 8):
        seeds.append((x, 0))
        seeds.append((x, h - 1))
    for y in range(0, h, 16):
        seeds.append((0, y))
        seeds.append((w - 1, y))

    for sx, sy in seeds:
        if ff[sy, sx] == 1:
            cv2.floodFill(ff, cv_mask, (sx, sy), 2)

    # Catch enclosed arm-torso background gaps (even small armpit triangles!)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats((ff == 1).astype(np.uint8), connectivity=8)
    for lbl in range(1, num_labels):
        if stats[lbl, cv2.CC_STAT_AREA] > 25:
            pts = labels == lbl
            if float(diff[pts].mean()) < 34 and float((b[pts] - g[pts]).mean()) > 8:
                ff[pts] = 2

    fg = np.where(ff == 2, 0, 255).astype(np.uint8)
    # Remove ragged stipple dots along dark sticker halo via smooth morphological open/close
    k5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, k5)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, k5)
    # Remove any isolated tiny islands (< 300px)
    n_fg, fg_lbls, fg_stats, _ = cv2.connectedComponentsWithStats((fg > 128).astype(np.uint8), connectivity=8)
    clean_fg = np.zeros_like(fg)
    for lbl in range(1, n_fg):
        if fg_stats[lbl, cv2.CC_STAT_AREA] >= 300:
            clean_fg[fg_lbls == lbl] = 255

    alpha_blur = cv2.GaussianBlur(clean_fg, (3, 3), 0.75)
    interior = cv2.erode(clean_fg, np.ones((3, 3), np.uint8), iterations=1)
    alpha_final = np.where(interior == 255, 255, alpha_blur)

    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA)
    rim = (alpha_final > 0) & (alpha_final < 252) & ((img[:, :, 0].astype(np.int16) - img[:, :, 1].astype(np.int16)) > 8)
    rgba[rim, 0] = np.minimum(rgba[rim, 0], rgba[rim, 1] + 4)
    rgba[rim, 2] = np.minimum(rgba[rim, 2], rgba[rim, 1] + 4)
    rgba[:, :, 3] = alpha_final
    return Image.fromarray(rgba, mode="RGBA")


def blend_face_onto_neutral(neutral_rgba: Image.Image, expr_rgba: Image.Image, src_mouth_only: bool = False) -> Image.Image:
    """Blend clean inner facial features from expr_rgba onto neutral_rgba hands-in-pockets body."""
    base = np.array(neutral_rgba).copy()
    donor = np.array(expr_rgba)
    h, w = base.shape[:2]

    mask = np.zeros((h, w), dtype=np.float32)
    if src_mouth_only:
        # Cleanly copy open-talking mouth region around (432, 358)
        cv2.ellipse(mask, (432, 358), (28, 17), 0, 0, 360, 1.0, -1)
        mask = cv2.GaussianBlur(mask, (13, 13), 4.0)
    else:
        # Inner face oval (eyebrows + eyes + nose + mouth, safely inside chin & bangs!)
        cv2.ellipse(mask, (432, 306), (68, 72), 0, 0, 360, 1.0, -1)
        mask = cv2.GaussianBlur(mask, (21, 21), 7.0)

    m3 = mask[:, :, None]
    out_rgb = base[:, :, :3].astype(np.float32) * (1.0 - m3) + donor[:, :, :3].astype(np.float32) * m3
    base[:, :, :3] = np.clip(out_rgb, 0, 255).astype(np.uint8)
    return Image.fromarray(base, mode="RGBA")


def inpaint_clean_mouth_plate(rgba_img: Image.Image, mouth_cx: int = 432, mouth_cy: int = 354) -> Image.Image:
    """Create seamless talking base plate via clean horizontal cheek-to-cheek skin gradient fill."""
    arr = np.array(rgba_img).copy()
    rgb = arr[:, :, :3].astype(np.float32)
    h, w = rgb.shape[:2]

    rx, ry = 34, 15
    y0, y1 = max(0, mouth_cy - ry), min(h, mouth_cy + ry + 1)
    x0, x1 = max(0, mouth_cx - rx), min(w, mouth_cx + rx + 1)

    yy, xx = np.ogrid[y0:y1, x0:x1]
    dist = np.sqrt(((xx - mouth_cx) / float(rx)) ** 2 + ((yy - mouth_cy) / float(ry)) ** 2)
    mask_local = np.clip((1.0 - dist) * 3.6, 0.0, 1.0)

    # Smooth row-wise linear gradient sampled safely outside left/right mouth corners
    fill_rgb = rgb[y0:y1, x0:x1].copy()
    for r_idx, y in enumerate(range(y0, y1)):
        left_col = rgb[y, max(0, x0 - 6) : x0 - 1].mean(axis=0)
        right_col = rgb[y, x1 + 1 : min(w, x1 + 6)].mean(axis=0)
        for c_idx in range(x1 - x0):
            t = c_idx / max(1, (x1 - x0 - 1))
            fill_rgb[r_idx, c_idx] = left_col * (1.0 - t) + right_col * t

    m3 = mask_local[:, :, None]
    rgb[y0:y1, x0:x1] = rgb[y0:y1, x0:x1] * (1.0 - m3) + fill_rgb * m3
    arr[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, mode="RGBA")


def save_masked_part(rgba_arr: np.ndarray, alpha_mask: np.ndarray, out_path: Path):
    part = rgba_arr.copy()
    part[:, :, 3] = np.minimum(part[:, :, 3], alpha_mask)
    Image.fromarray(part, mode="RGBA").save(out_path)


def extract_body_parts(neutral_rgba: Image.Image, presenting_rgba: Image.Image):
    """Extract all 15 clean anatomical RGBA layers directly from the painted hero artwork."""
    bp_dir = MASTER / "body_parts"
    bp_dir.mkdir(parents=True, exist_ok=True)
    arr = np.array(neutral_rgba)
    pres = np.array(presenting_rgba)
    h, w = arr.shape[:2]

    def rect_mask(x1, y1, x2, y2, feather=5):
        m = np.zeros((h, w), dtype=np.float32)
        m[max(0, y1):min(h, y2), max(0, x1):min(w, x2)] = 255.0
        if feather > 0:
            m = cv2.GaussianBlur(m, (feather | 1, feather | 1), feather * 0.35)
        return m.astype(np.uint8)

    def ell_mask(cx, cy, rx, ry, feather=5):
        m = np.zeros((h, w), dtype=np.uint8)
        cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 255, -1)
        if feather > 0:
            m = cv2.GaussianBlur(m, (feather | 1, feather | 1), feather * 0.35)
        return m

    # 1. Head (full skull/face down to chin y=396)
    save_masked_part(arr, rect_mask(260, 72, 604, 398, feather=5), bp_dir / "head.png")

    # 2. Hair (top hair volume + bangs above face, using dark hair color gating below y=235)
    hair_m = np.zeros((h, w), dtype=np.uint8)
    hair_m[60:245, 260:604] = 255
    # Exclude skin pixels below eyebrow arch
    skin_diff = np.linalg.norm(arr[:, :, :3].astype(np.float32) - np.array([224, 164, 123]), axis=2)
    hair_m[(np.arange(h)[:, None] > 175) & (skin_diff < 52)] = 0
    save_masked_part(arr, cv2.GaussianBlur(hair_m, (3, 3), 0.7), bp_dir / "hair.png")

    # 3. Eyes (left + right eye ellipses)
    eyes_m = np.maximum(ell_mask(384, 272, 27, 15, 3), ell_mask(480, 272, 27, 15, 3))
    save_masked_part(arr, eyes_m, bp_dir / "eyes.png")

    # 4. Eyelids (upper eye lid + thick lash line band)
    lids_m = np.maximum(ell_mask(384, 263, 27, 8, 3), ell_mask(480, 263, 27, 8, 3))
    save_masked_part(arr, lids_m, bp_dir / "eyelids.png")

    # 5. Eyebrows
    brows_m = np.maximum(ell_mask(384, 246, 28, 10, 3), ell_mask(480, 246, 28, 10, 3))
    save_masked_part(arr, brows_m, bp_dir / "eyebrows.png")

    # 6. Nose
    save_masked_part(arr, ell_mask(432, 315, 16, 24, 3), bp_dir / "nose.png")

    # 7. Mouth (closed default)
    save_masked_part(arr, ell_mask(432, 355, 24, 12, 3), bp_dir / "mouth.png")

    # 8. Jaw & Lower Face
    save_masked_part(arr, ell_mask(432, 344, 96, 62, 7), bp_dir / "jaw.png")

    # 9. Neck
    save_masked_part(arr, rect_mask(368, 376, 496, 468, 5), bp_dir / "neck.png")

    # 10. Torso & Sweatshirt body
    save_masked_part(arr, rect_mask(150, 420, 720, 1020, 5), bp_dir / "torso.png")

    # 11. Shoulders & Ribbed Collar
    save_masked_part(arr, rect_mask(180, 415, 684, 590, 5), bp_dir / "shoulders.png")

    # 12. Arms (sleeves + presenting arm from presenting pose)
    arms_m = np.maximum(rect_mask(140, 470, 310, 990, 5), rect_mask(554, 470, 730, 990, 5))
    save_masked_part(arr, arms_m, bp_dir / "arms.png")

    # 13. Hands (open presenting hand + fingers extracted cleanly from pose_explaining)
    save_masked_part(pres, ell_mask(170, 496, 86, 86, 5), bp_dir / "hands.png")

    # 14. Sweatshirt complete upper garment (torso + sleeves without head/pants)
    sw_m = rect_mask(140, 418, 724, 992, 5)
    save_masked_part(arr, sw_m, bp_dir / "sweatshirt.png")

    # 15. Accessories (silver V-chain necklace + pendant + both black ear studs)
    acc_m = np.maximum(ell_mask(312, 326, 12, 12, 3), ell_mask(552, 326, 12, 12, 3))
    neck_box = rect_mask(364, 418, 502, 650, 3)
    # Keep necklace grey/silver/dark pixels (avoid creamy sweatshirt pixels)
    is_sweat = np.linalg.norm(arr[:, :, :3].astype(np.float32) - np.array([229, 213, 188]), axis=2) < 28
    neck_box[is_sweat] = 0
    acc_m = np.maximum(acc_m, neck_box)
    save_masked_part(arr, acc_m, bp_dir / "accessories.png")


def main():
    for d in ["poses", "expressions", "body_parts", "gestures", "character_model_sheet", "reference_frames", "mouth_shapes"]:
        (MASTER / d).mkdir(parents=True, exist_ok=True)
    (PUBLIC_CHAR / "poses").mkdir(parents=True, exist_ok=True)
    (PUBLIC_CHAR / "lip_bases").mkdir(parents=True, exist_ok=True)

    # Clear old SVG PNGs first so no stale files remain
    for d in ["poses", "expressions", "body_parts", "gestures"]:
        for old_f in (MASTER / d).glob("*.png"):
            old_f.unlink()
    for old_f in (MASTER / "character_model_sheet").glob("turn_*.png"):
        old_f.unlink()

    # 1. Cutout all primary + generated sources
    cutouts = {}
    for k, src in SRC_MAP.items():
        if src.exists():
            cutouts[k] = cutout_purple_bg(src)

    # Save master cutout reference
    cutouts["01_front_neutral"].save(MASTER / "reference_frames" / "cutout_primary_hero.png")

    # Build clean hybrid poses for 03_front_talking, 04_surprised, 07_relaxed_half_lidded
    cutouts["03_front_talking"] = blend_face_onto_neutral(cutouts["01_front_neutral"], cutouts["13_one_hand_presenting"], src_mouth_only=True)
    cutouts["04_surprised"] = blend_face_onto_neutral(cutouts["01_front_neutral"], cutouts["04_surprised"], src_mouth_only=False)
    cutouts["07_relaxed_half_lidded"] = blend_face_onto_neutral(cutouts["01_front_neutral"], cutouts["07_relaxed_half_lidded"], src_mouth_only=False)

    # 2. Write all 17 poses + sync into Remotion public/
    for name in [
        "01_front_neutral", "02_front_smiling", "03_front_talking", "04_surprised",
        "05_excited", "06_slightly_confused", "07_relaxed_half_lidded", "08_laughing",
        "09_serious_explaining", "10_looking_left", "11_looking_right", "12_looking_at_phone",
        "13_one_hand_presenting", "14_pointing_gesture", "15_both_hands_explaining",
        "16_phone_holding_pose", "17_final_waving_pose",
    ]:
        out_p = MASTER / "poses" / f"{name}.png"
        cutouts[name].save(out_p)
        cutouts[name].save(PUBLIC_CHAR / "poses" / f"{name}.png")

    # Create seamless mouth-inpainted talking plates for active speech poses (including smiling & excited!)
    talk_bases = [
        ("01_front_neutral", 432, 354),
        ("02_front_smiling", 432, 356),
        ("05_excited", 432, 358),
        ("09_serious_explaining", 432, 356),
        ("13_one_hand_presenting", 432, 355),
        ("14_pointing_gesture", 432, 354),
        ("15_both_hands_explaining", 432, 354),
        ("16_phone_holding_pose", 432, 354),
        ("17_final_waving_pose", 432, 354),
    ]
    for bname, mcx, mcy in talk_bases:
        plate = inpaint_clean_mouth_plate(cutouts[bname], mcx, mcy)
        plate.save(PUBLIC_CHAR / "lip_bases" / f"{bname}.png")

    # 3. Save 9 expressions
    expr_map = {
        "01_neutral": cutouts["01_front_neutral"],
        "02_smiling": cutouts["02_front_smiling"],
        "03_talking": cutouts["03_front_talking"],
        "04_surprised": cutouts["04_surprised"],
        "05_excited": cutouts["05_excited"],
        "06_confused": cutouts["06_slightly_confused"],
        "07_relaxed_half_lidded": cutouts["07_relaxed_half_lidded"],
        "08_laughing": cutouts["08_laughing"],
        "09_serious_explaining": cutouts["09_serious_explaining"],
    }
    for ename, img in expr_map.items():
        img.save(MASTER / "expressions" / f"{ename}.png")

    # 4. Turnaround views (front, 3/4 left, 3/4 right, side left, side right)
    cutouts["01_front_neutral"].save(MASTER / "character_model_sheet" / "turn_01_front.png")
    cutouts["10_looking_left"].save(MASTER / "character_model_sheet" / "turn_02_three_quarter_left.png")
    cutouts["11_looking_right"].save(MASTER / "character_model_sheet" / "turn_03_three_quarter_right.png")
    side_left = cutouts["turn_05_side_right"].transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    side_left.save(MASTER / "character_model_sheet" / "turn_04_side_left.png")
    cutouts["turn_05_side_right"].save(MASTER / "character_model_sheet" / "turn_05_side_right.png")

    # 5. Gestures
    gest_map = {
        "01_one_hand_presenting": cutouts["13_one_hand_presenting"],
        "02_pointing": cutouts["14_pointing_gesture"],
        "03_both_hands_explaining": cutouts["15_both_hands_explaining"],
        "04_phone_looking": cutouts["12_looking_at_phone"],
        "05_phone_holding": cutouts["16_phone_holding_pose"],
        "06_waving": cutouts["17_final_waving_pose"],
    }
    for gname, img in gest_map.items():
        img.save(MASTER / "gestures" / f"{gname}.png")

    # 6. Body parts (15 RGBA layers)
    extract_body_parts(cutouts["01_front_neutral"], cutouts["13_one_hand_presenting"])

    print("Hybrid master asset pack built successfully!")


if __name__ == "__main__":
    main()
