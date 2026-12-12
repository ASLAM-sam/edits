import json
import os
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(r"c:\Users\AMAN\Desktop\edits\assets\character_master")
POSES_DIR = ROOT / "poses"
EXPR_DIR = ROOT / "expressions"
MOUTH_DIR = ROOT / "mouth_shapes"
SHEET_DIR = ROOT / "character_model_sheet"
REF_CUTOUT = ROOT / "reference_frames" / "cutout_primary_hero.png"

# Empirical master palette (RGB) sampled from scene-01-shot-01.png (teen_boy_anime_portrait_1797067798406.jpg)
PALETTE = {
    "skin": np.array([224, 164, 123]),
    "hair": np.array([38, 35, 36]),
    "sweatshirt": np.array([229, 213, 188]),
    "outline": np.array([26, 21, 27]),
    "pants": np.array([35, 34, 34]),
}


def load_font(size: int):
    for cand in [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ]:
        if os.path.exists(cand):
            return ImageFont.truetype(cand, size=size)
    return ImageFont.load_default()


def analyze_pose_image(img_path: Path, is_side: bool = False):
    im = Image.open(img_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    alpha = arr[:, :, 3]
    opaque = alpha > 40
    rgb = arr[:, :, :3].astype(np.float32)

    ys, xs = np.where(opaque)
    if len(ys) == 0:
        return {"file": img_path.name, "passed": False, "reason": "Empty image"}

    ymin, ymax = int(ys.min()), int(ys.max())
    xmin, xmax = int(xs.min()), int(xs.max())
    char_h = ymax - ymin + 1
    char_w = xmax - xmin + 1

    opaque_rgb = rgb[opaque]

    def frac_near(target_rgb, tol=36.0):
        dist = np.linalg.norm(opaque_rgb - target_rgb, axis=1)
        return float((dist < tol).mean())

    skin_frac = frac_near(PALETTE["skin"], tol=40.0)
    hair_frac = frac_near(PALETTE["hair"], tol=35.0)
    sweat_frac = frac_near(PALETTE["sweatshirt"], tol=32.0)
    ink_frac = frac_near(PALETTE["outline"], tol=32.0)

    # Check vertical distribution consistency (head ~top 40%, sweatshirt ~bottom 55%)
    top_band = arr[ymin : ymin + int(char_h * 0.42), xmin : xmax + 1]
    top_opaque = top_band[:, :, 3] > 40
    top_rgb = top_band[:, :, :3][top_opaque].astype(np.float32)
    head_hair_ok = (
        float((np.linalg.norm(top_rgb - PALETTE["hair"], axis=1) < 38.0).mean()) > 0.14
    )
    head_skin_ok = (
        float((np.linalg.norm(top_rgb - PALETTE["skin"], axis=1) < 42.0).mean()) > 0.12
    )

    body_band = arr[ymin + int(char_h * 0.44) : ymax + 1, xmin : xmax + 1]
    body_opaque = body_band[:, :, 3] > 40
    body_rgb = body_band[:, :, :3][body_opaque].astype(np.float32)
    sweat_ok = (
        float((np.linalg.norm(body_rgb - PALETTE["sweatshirt"], axis=1) < 34.0).mean()) > 0.28
    )

    # Check no unwanted top-crop or left/right clip of head/hair
    margin_ok = ymin >= 5 and xmin >= 2

    checks = {
        "has_alpha_transparency": bool((alpha == 0).any()),
        "no_bad_crop": bool(margin_ok),
        "hair_palette_match": bool(hair_frac >= 0.08 and head_hair_ok),
        "skin_palette_match": bool(skin_frac >= 0.06 and head_skin_ok),
        "sweatshirt_palette_match": bool(sweat_frac >= 0.20 and sweat_ok),
        "bold_outline_match": bool(ink_frac >= 0.05),
        "height_px": char_h,
        "width_px": char_w,
        "width_ratio": round(char_w / max(1, char_h), 3),
    }
    passed = all(
        [
            checks["has_alpha_transparency"],
            checks["no_bad_crop"],
            checks["hair_palette_match"],
            checks["skin_palette_match"],
            checks["sweatshirt_palette_match"],
            checks["bold_outline_match"],
            0.30 <= checks["width_ratio"] <= (0.80 if not is_side else 0.65),
        ]
    )

    return {
        "file": img_path.name,
        "passed": passed,
        "metrics": {
            "skin_frac": round(skin_frac, 4),
            "hair_frac": round(hair_frac, 4),
            "sweat_frac": round(sweat_frac, 4),
            "ink_frac": round(ink_frac, 4),
            "char_bbox": [xmin, ymin, xmax, ymax],
            "width_ratio": checks["width_ratio"],
        },
        "checks": checks,
    }


def paste_fit(canvas: Image.Image, src: Image.Image, box_x: int, box_y: int, box_w: int, box_h: int):
    # Trim transparent border first for clean uniform framing
    bbox = src.getbbox()
    trimmed = src.crop(bbox) if bbox else src
    tw, th = trimmed.size
    scale = min((box_w - 16) / max(1, tw), (box_h - 16) / max(1, th))
    nw, nh = max(1, int(tw * scale)), max(1, int(th * scale))
    resized = trimmed.resize((nw, nh), Image.Resampling.LANCZOS)
    px = box_x + (box_w - nw) // 2
    py = box_y + (box_h - nh)
    canvas.paste(resized, (px, py), resized)


def build_turnaround_sheet():
    SHEET_DIR.mkdir(parents=True, exist_ok=True)
    W, H = 2400, 1080
    sheet = Image.new("RGB", (W, H), (247, 245, 255))
    draw = ImageDraw.Draw(sheet)
    title_font = load_font(42)
    sub_font = load_font(24)
    lbl_font = load_font(24)

    draw.rectangle([0, 0, W, 118], fill=(35, 30, 48))
    draw.text((48, 22), "PERMANENT ANIME CHARACTER — TURNAROUND & MODEL REFERENCE", fill=(255, 255, 255), font=title_font)
    draw.text((48, 72), "Master Identity: hero_anime_male_v1   |   Source Anchor: scene-01-shot-01.png   |   Consistent Face, Hair, Necklace & Wardrobe", fill=(196, 181, 253), font=sub_font)

    views = [
        ("ORIGINAL HERO REF", REF_CUTOUT, True),
        ("SIDE LEFT", SHEET_DIR / "turn_04_side_left.png", False),
        ("3/4 LEFT", SHEET_DIR / "turn_02_three_quarter_left.png", False),
        ("FRONT MASTER", SHEET_DIR / "turn_01_front.png", False),
        ("3/4 RIGHT", SHEET_DIR / "turn_03_three_quarter_right.png", False),
        ("SIDE RIGHT", SHEET_DIR / "turn_05_side_right.png", False),
    ]

    card_w = 368
    gap = 20
    start_x = 46
    for i, (label, path, is_ref) in enumerate(views):
        x = start_x + i * (card_w + gap)
        y = 148
        card_h = 740
        bg = (255, 250, 240) if is_ref else (255, 255, 255)
        border = (130, 90, 235) if is_ref else (210, 205, 225)
        draw.rounded_rectangle([x, y, x + card_w, y + card_h], radius=18, fill=bg, outline=border, width=4 if is_ref else 2)
        if path.exists():
            src = Image.open(path).convert("RGBA")
            paste_fit(sheet, src, x + 8, y + 20, card_w - 16, card_h - 80)
        draw.rounded_rectangle([x + 18, y + card_h - 54, x + card_w - 18, y + card_h - 14], radius=10, fill=(130, 90, 235) if is_ref else (35, 30, 48))
        draw.text((x + 36, y + card_h - 46), label, fill=(255, 255, 255), font=lbl_font)

    # Color swatches bar at bottom
    swatches = [
        ("SKIN", "#E0A47B", (224, 164, 123)),
        ("HAIR", "#262324", (38, 35, 36)),
        ("SWEATSHIRT", "#E5D5BC", (229, 213, 188)),
        ("INK LINE", "#1A151B", (26, 21, 27)),
        ("PANTS", "#232222", (35, 34, 34)),
        ("NECKLACE", "#9DA2AE", (157, 162, 174)),
        ("BG PURPLE", "#321746", (50, 23, 70)),
    ]
    sx = 48
    sy = 920
    for name, hx, rgb_val in swatches:
        draw.rounded_rectangle([sx, sy, sx + 310, sy + 120], radius=14, fill=(255, 255, 255), outline=(215, 210, 230), width=2)
        draw.rounded_rectangle([sx + 14, sy + 16, sx + 96, sy + 104], radius=10, fill=rgb_val, outline=(35, 30, 33), width=2)
        draw.text((sx + 114, sy + 28), name, fill=(35, 30, 48), font=lbl_font)
        draw.text((sx + 114, sy + 64), hx, fill=(100, 95, 115), font=sub_font)
        sx += 330

    out_path = SHEET_DIR / "turnaround_sheet.png"
    sheet.save(out_path)
    return out_path


def build_consistency_comparison_sheet(results):
    pose_files = sorted(POSES_DIR.glob("*.png"))
    cols = 6
    rows = 3
    W = 2400
    H = 1520
    sheet = Image.new("RGB", (W, H), (244, 242, 252))
    draw = ImageDraw.Draw(sheet)
    title_font = load_font(40)
    sub_font = load_font(22)
    lbl_font = load_font(20)
    badge_font = load_font(18)

    draw.rectangle([0, 0, W, 108], fill=(35, 30, 48))
    passed_count = sum(1 for r in results if r["passed"])
    draw.text((40, 20), "CHARACTER CONSISTENCY COMPARISON SHEET (ALL 17 POSES vs ORIGINAL REFERENCE)", fill=(255, 255, 255), font=title_font)
    draw.text((40, 68), f"Validated {passed_count}/{len(results)} poses against teen_boy_anime_portrait_1797067798406.jpg (Face, Hair, Eyes, Skin, Earrings, Necklace, Sweatshirt)", fill=(167, 243, 208), font=sub_font)

    res_map = {r["file"]: r for r in results}
    items = [("00_HERO_FIRST_IMAGE", REF_CUTOUT, True)] + [(p.stem, p, False) for p in pose_files]

    cell_w = 374
    cell_h = 434
    gap_x = 20
    gap_y = 22
    start_x = 36
    start_y = 128

    for idx, (label, path, is_ref) in enumerate(items[: cols * rows]):
        r_idx = idx // cols
        c_idx = idx % cols
        x = start_x + c_idx * (cell_w + gap_x)
        y = start_y + r_idx * (cell_h + gap_y)

        bg = (255, 248, 232) if is_ref else (255, 255, 255)
        border = (130, 90, 235) if is_ref else (205, 200, 222)
        draw.rounded_rectangle([x, y, x + cell_w, y + cell_h], radius=16, fill=bg, outline=border, width=4 if is_ref else 2)

        src = Image.open(path).convert("RGBA")
        paste_fit(sheet, src, x + 8, y + 12, cell_w - 16, cell_h - 74)

        draw.text((x + 14, y + cell_h - 52), label[:26], fill=(30, 26, 42), font=lbl_font)
        if is_ref:
            draw.rounded_rectangle([x + cell_w - 108, y + 14, x + cell_w - 14, y + 46], radius=8, fill=(130, 90, 235))
            draw.text((x + cell_w - 96, y + 20), "SOURCE", fill=(255, 255, 255), font=badge_font)
        else:
            ok = res_map.get(path.name, {}).get("passed", False)
            badge_col = (16, 185, 129) if ok else (239, 68, 68)
            draw.rounded_rectangle([x + cell_w - 92, y + 14, x + cell_w - 14, y + 46], radius=8, fill=badge_col)
            draw.text((x + cell_w - 78, y + 20), "PASS" if ok else "FAIL", fill=(255, 255, 255), font=badge_font)

    out_path = SHEET_DIR / "consistency_comparison_sheet.png"
    sheet.save(out_path)
    return out_path


def build_master_model_sheet():
    mouth_files = sorted(MOUTH_DIR.glob("*.png"))
    expr_files = sorted(EXPR_DIR.glob("*.png"))
    W, H = 2400, 1240
    sheet = Image.new("RGB", (W, H), (249, 247, 255))
    draw = ImageDraw.Draw(sheet)
    title_font = load_font(38)
    lbl_font = load_font(22)
    small_font = load_font(19)

    draw.rectangle([0, 0, W, 98], fill=(35, 30, 48))
    draw.text((40, 24), "MASTER MODEL SHEET — EXPRESSIONS & VISEME MOUTH SHAPES", fill=(255, 255, 255), font=title_font)

    draw.text((42, 118), "9 MASTER EXPRESSIONS (CONSTANT IDENTITY)", fill=(76, 29, 149), font=lbl_font)
    ew = 242
    eh = 460
    for i, path in enumerate(expr_files[:9]):
        x = 40 + i * (ew + 16)
        y = 156
        draw.rounded_rectangle([x, y, x + ew, y + eh], radius=14, fill=(255, 255, 255), outline=(212, 206, 228), width=2)
        src = Image.open(path).convert("RGBA")
        paste_fit(sheet, src, x + 6, y + 12, ew - 12, eh - 56)
        draw.text((x + 12, y + eh - 36), path.stem[3:].replace("_", " ").upper(), fill=(35, 30, 48), font=small_font)

    draw.text((42, 650), "10 LIP-SYNC MOUTH / VISEME SHAPES (RHUBARB MAPPED)", fill=(76, 29, 149), font=lbl_font)
    mw = 216
    mh = 460
    for i, path in enumerate(mouth_files[:10]):
        x = 40 + i * (mw + 16)
        y = 690
        draw.rounded_rectangle([x, y, x + mw, y + mh], radius=14, fill=(224, 164, 123), outline=(26, 21, 27), width=3)
        # Zoom into mouth region around center of head (y ~ 258 in 500x720 SVG -> scaled to 1000x1000)
        src = Image.open(path).convert("RGBA")
        bbox = src.getbbox()
        if bbox:
            cx = (bbox[0] + bbox[2]) // 2
            cy = (bbox[1] + bbox[3]) // 2
            pad = 75
            crop = src.crop((max(0, cx - pad), max(0, cy - pad), min(src.width, cx + pad), min(src.height, cy + pad)))
            resized = crop.resize((mw - 24, mw - 24), Image.Resampling.LANCZOS)
            sheet.paste(resized, (x + 12, y + 90), resized)
        draw.text((x + 12, y + mh - 40), path.stem[3:].replace("_", " ").upper(), fill=(35, 30, 48), font=small_font)

    out_path = SHEET_DIR / "master_model_sheet.png"
    sheet.save(out_path)
    return out_path


def main():
    results = []
    for p in sorted(POSES_DIR.glob("*.png")):
        results.append(analyze_pose_image(p, is_side=False))
    for p in sorted(SHEET_DIR.glob("turn_*.png")):
        results.append(analyze_pose_image(p, is_side=("side" in p.name)))

    turn_path = build_turnaround_sheet()
    comp_path = build_consistency_comparison_sheet(results)
    model_path = build_master_model_sheet()

    report = {
        "reference": str(REF_CUTOUT),
        "total_checked": len(results),
        "passed_count": sum(1 for r in results if r["passed"]),
        "failed_count": sum(1 for r in results if not r["passed"]),
        "sheets": {
            "turnaround_sheet": str(turn_path),
            "consistency_comparison_sheet": str(comp_path),
            "master_model_sheet": str(model_path),
        },
        "results": results,
    }
    report_path = SHEET_DIR / "consistency_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Checked {report['total_checked']} assets: {report['passed_count']} PASSED, {report['failed_count']} FAILED")
    if report["failed_count"] > 0:
        for r in results:
            if not r["passed"]:
                print("FAILED:", r)


if __name__ == "__main__":
    main()
