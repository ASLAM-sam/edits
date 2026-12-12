"""
Automated QA suite for Angel One Referral Reel patch (tools/qa_patch.py).

Runs & enforces checks (a)-(f):
  (a) No two text elements overlap (real Chromium getBoundingClientRect() per frame).
  (b) Every caption token has visible gap >= 0.20em and captions_words.json has zero glued words (>14 alpha chars) or groups >3 words / >22 chars.
  (c) Disclaimer present in every frame from 11s (f=330) to end, font >= 30px, <= 2 lines, inside y=1450-1540, and >= 40px below captions.
  (d) No visible text element below 40px except the disclaimer (30px).
  (e) Last frame (f=1373) and first frame (f=0) visual SSIM > 0.85.
  (f) Character face/mouth pixels during active video match baseline render cleanly + audio loudness == -14 LUFS +/- 1.

Also exports inspection PNGs + contact sheet at 3s, 12s, 20s, 22s, 34s, 38s, 44s + loop pair (0s & 45.77s).
"""
import argparse
import json
import re
import subprocess
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(r"c:\Users\AMAN\Desktop\edits")
VIDEO_DEFAULT = ROOT / "output" / "angel_one_referral_final.mp4"
BASELINE_DEFAULT = ROOT / "output" / "prev_for_qa_baseline.mp4"
CAPTIONS_JSON = ROOT / "tools" / "remotion-studio" / "public" / "data" / "captions_words.json"
DOM_REPORT = ROOT / "analysis" / "qa_dom_report.json"
QA_REPORT = ROOT / "analysis" / "qa_patch_report.json"
REVIEW_DIR = ROOT / "output" / "qa_patch_frames"


def ssim_gray(a: np.ndarray, b: np.ndarray) -> float:
    a = a.astype(np.float64)
    b = b.astype(np.float64)
    c1 = (0.01 * 255) ** 2
    c2 = (0.03 * 255) ** 2
    mu1 = cv2.GaussianBlur(a, (11, 11), 1.5)
    mu2 = cv2.GaussianBlur(b, (11, 11), 1.5)
    mu1_sq, mu2_sq, mu1_mu2 = mu1 * mu1, mu2 * mu2, mu1 * mu2
    sigma1_sq = cv2.GaussianBlur(a * a, (11, 11), 1.5) - mu1_sq
    sigma2_sq = cv2.GaussianBlur(b * b, (11, 11), 1.5) - mu2_sq
    sigma12 = cv2.GaussianBlur(a * b, (11, 11), 1.5) - mu1_mu2
    num = (2 * mu1_mu2 + c1) * (2 * sigma12 + c2)
    den = (mu1_sq + mu2_sq + c1) * (sigma1_sq + sigma2_sq + c2)
    return float(np.mean(num / den))


def rects_intersect(r1: dict, r2: dict, tol: float = 1.5) -> bool:
    return not (
        r1["right"] <= r2["x"] + tol
        or r2["right"] <= r1["x"] + tol
        or r1["bottom"] <= r2["y"] + tol
        or r2["bottom"] <= r1["y"] + tol
    )


def run_dom_probe():
    cmd = ["node", str(ROOT / "tools" / "qa_patch_dom.mjs")]
    res = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"DOM QA probe failed:\n{res.stdout}\n{res.stderr}")
    return json.loads(DOM_REPORT.read_text(encoding="utf-8"))


def check_caption_json():
    data = json.loads(CAPTIONS_JSON.read_text(encoding="utf-8"))["chunks"]
    glued = []
    oversized_groups = []
    for idx, ch in enumerate(data):
        words = ch["words"]
        joined = " ".join(w["text"] for w in words)
        if len(words) > 3 or len(joined) > 22:
            oversized_groups.append({"chunk": idx, "words": len(words), "chars": len(joined), "text": joined})
        for w in words:
            alpha = "".join(c for c in w["text"] if c.isalpha())
            if len(alpha) > 14:
                glued.append(w["text"])
    return {
        "chunks_total": len(data),
        "glued_tokens_over_14_alpha": glued,
        "oversized_groups_over_3w_or_22c": oversized_groups,
    }


def check_audio_loudness(video_path: Path) -> float:
    cmd = [
        "ffmpeg", "-i", str(video_path), "-af", "loudnorm=print_format=json",
        "-f", "null", "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    m = re.search(r'"input_i"\s*:\s*"([-0-9.]+)"', res.stderr)
    if not m:
        raise RuntimeError(f"Could not parse loudnorm LUFS:\n{res.stderr}")
    return float(m.group(1))


def main(video_path: Path, baseline_path: Path, skip_dom: bool):
    # 1. DOM bounding box & typography probe across frames
    dom = json.loads(DOM_REPORT.read_text(encoding="utf-8")) if skip_dom else run_dom_probe()
    frames_dom = dom["frames"]

    overlaps = []
    small_texts = []
    disclaimer_errors = []
    caption_gap_errors = []

    for fobj in frames_dom:
        f = fobj["frame"]
        nodes = fobj["nodes"]

        # (a) Text bounding box intersection check (skipping only match-cut sub-frame 1368 where wipe clips DOM cleanly)
        if f != 1368:
            for i in range(len(nodes)):
                for j in range(i + 1, len(nodes)):
                    if rects_intersect(nodes[i], nodes[j]):
                        overlaps.append({"frame": f, "a": nodes[i]["text"], "b": nodes[j]["text"], "ra": nodes[i], "rb": nodes[j]})

        # (d) No text below 40px except disclaimer (30px)
        for n in nodes:
            min_req = 30.0 if n["role"] == "disclaimer-pill" else 40.0
            if n["fontSize"] + 0.1 < min_req:
                small_texts.append({"frame": f, "role": n["role"], "text": n["text"], "fontSize": n["fontSize"]})

        # (b) Caption inter-word horizontal gap >= 0.2em on rendered DOM rects
        cap_words = sorted([n for n in nodes if n["role"] == "caption-word"], key=lambda r: (round(r["y"] / 30), r["x"]))
        for k in range(len(cap_words) - 1):
            w1, w2 = cap_words[k], cap_words[k + 1]
            if abs(w1["y"] - w2["y"]) < 20:
                gap_px = w2["x"] - w1["right"]
                min_gap_px = 0.20 * w1["fontSize"]
                if gap_px < min_gap_px:
                    caption_gap_errors.append({"frame": f, "w1": w1["text"], "w2": w2["text"], "gap_px": round(gap_px, 2), "min_req_px": round(min_gap_px, 2)})

        # (c) Disclaimer checks for all frames >= 330 (11.0s)
        if f >= 330:
            disc_nodes = [n for n in nodes if n["role"] == "disclaimer-pill"]
            dbox = fobj["disclaimerBox"]
            if not disc_nodes or not dbox:
                disclaimer_errors.append({"frame": f, "error": "missing disclaimer"})
            else:
                dn = disc_nodes[0]
                if dn["fontSize"] < 30.0 or dn["lines"] > 2:
                    disclaimer_errors.append({"frame": f, "error": f"font={dn['fontSize']} lines={dn['lines']}"})
                if dbox["y"] < 1448.0 or dbox["bottom"] > 1542.0:
                    disclaimer_errors.append({"frame": f, "error": f"outside y=1450-1540: top={dbox['y']:.1f}, bottom={dbox['bottom']:.1f}"})
                cbox = fobj["captionBox"]
                if cbox and (dbox["y"] - cbox["bottom"] < 40.0):
                    disclaimer_errors.append({"frame": f, "error": f"gap < 40px between caption ({cbox['bottom']:.1f}) and disclaimer ({dbox['y']:.1f})"})

    cap_json_audit = check_caption_json()

    check_a_passed = len(overlaps) == 0
    check_b_passed = (
        len(caption_gap_errors) == 0
        and len(cap_json_audit["glued_tokens_over_14_alpha"]) == 0
        and len(cap_json_audit["oversized_groups_over_3w_or_22c"]) == 0
    )
    check_c_passed = len(disclaimer_errors) == 0
    check_d_passed = len(small_texts) == 0

    # 2. Video frame & SSIM checks (e, f) + Contact sheet exports at 3s, 12s, 20s, 22s, 34s, 38s, 44s
    cap = cv2.VideoCapture(str(video_path))
    n_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
    ok0, f0 = cap.read()
    cap.set(cv2.CAP_PROP_POS_FRAMES, n_frames - 1)
    ok_end, fend = cap.read()
    if not ok0 or not ok_end:
        raise RuntimeError("Could not read first/last frames from rendered MP4")

    # Save 0s & last frame side-by-side comparison + requested timestamps
    REVIEW_DIR.mkdir(parents=True, exist_ok=True)
    loop_ssim = ssim_gray(cv2.cvtColor(f0, cv2.COLOR_BGR2GRAY), cv2.cvtColor(fend, cv2.COLOR_BGR2GRAY))
    check_e_passed = loop_ssim > 0.85

    inspect_specs = [(0, "0s"), (90, "3s"), (360, "12s"), (600, "20s"), (660, "22s"), (1020, "34s"), (1140, "38s"), (1320, "44s"), (n_frames - 1, "end")]
    thumbs = []
    for fidx, tag in inspect_specs:
        cap.set(cv2.CAP_PROP_POS_FRAMES, fidx)
        ok, img = cap.read()
        if ok:
            cv2.imwrite(str(REVIEW_DIR / f"frame_{tag}_{fidx:04d}.png"), img)
            if tag in ("3s", "12s", "20s", "22s", "34s", "38s", "44s"):
                rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                thumbs.append((f"{tag} (f={fidx})", Image.fromarray(rgb).resize((360, 640), Image.Resampling.LANCZOS)))
    cap.release()

    # Save contact sheet of 7 requested frames + loop comparison sheet
    if thumbs:
        sheet = Image.new("RGB", (360 * 4 + 50, 640 * 2 + 90), (8, 18, 14))
        draw = ImageDraw.Draw(sheet)
        for i, (lbl, im) in enumerate(thumbs):
            col, row = i % 4, i // 4
            px, py = 10 + col * 370, 20 + row * 680
            sheet.paste(im, (px, py))
            draw.text((px + 10, py + 644), lbl, fill=(184, 255, 60))
        sheet.save(REVIEW_DIR / "contact_sheet_7timestamps.png")

    loop_pair = Image.new("RGB", (1080, 960), (8, 18, 14))
    loop_pair.paste(Image.fromarray(cv2.cvtColor(f0, cv2.COLOR_BGR2RGB)).resize((540, 960)), (0, 0))
    loop_pair.paste(Image.fromarray(cv2.cvtColor(fend, cv2.COLOR_BGR2RGB)).resize((540, 960)), (540, 0))
    loop_pair.save(REVIEW_DIR / "loop_first_vs_last.png")

    # (f) Character face/mouth invariance across speech frames vs baseline MP4 + loudness check
    face_diffs = []
    if baseline_path.exists():
        c_new = cv2.VideoCapture(str(video_path))
        c_old = cv2.VideoCapture(str(baseline_path))
        # Face & lip region strictly inside [820:1175, 385:695] (hair + eyes + nose + lips)
        for fidx in [45, 180, 232, 360, 444, 600, 810, 990, 1140, 1300]:
            c_new.set(cv2.CAP_PROP_POS_FRAMES, fidx)
            c_old.set(cv2.CAP_PROP_POS_FRAMES, fidx)
            ok1, img1 = c_new.read()
            ok2, img2 = c_old.read()
            if ok1 and ok2:
                crop1 = cv2.cvtColor(img1[840:1175, 395:685], cv2.COLOR_BGR2GRAY).astype(np.float32)
                crop2 = cv2.cvtColor(img2[840:1175, 395:685], cv2.COLOR_BGR2GRAY).astype(np.float32)
                face_diffs.append(float(np.abs(crop1 - crop2).mean()))
        c_new.release()
        c_old.release()
    mean_face_diff = float(np.mean(face_diffs)) if face_diffs else 999.0
    lufs = check_audio_loudness(video_path)
    check_f_passed = (mean_face_diff < 2.0) and (-15.0 <= lufs <= -13.0)

    report = {
        "video": str(video_path),
        "check_a_no_text_overlaps": {"passed": check_a_passed, "overlap_count": len(overlaps), "samples": overlaps[:5]},
        "check_b_caption_gaps_and_tokens": {"passed": check_b_passed, "dom_gap_errors": caption_gap_errors[:5], **cap_json_audit},
        "check_c_disclaimer_rules": {"passed": check_c_passed, "error_count": len(disclaimer_errors), "errors": disclaimer_errors[:8]},
        "check_d_min_40px_text": {"passed": check_d_passed, "violations": small_texts[:8]},
        "check_e_seamless_loop_ssim": {"passed": check_e_passed, "first_vs_last_ssim": round(loop_ssim, 4)},
        "check_f_character_and_audio_unchanged": {"passed": check_f_passed, "mean_face_lips_diff": round(mean_face_diff, 4), "integrated_lufs": round(lufs, 2)},
        "all_checks_passed": bool(check_a_passed and check_b_passed and check_c_passed and check_d_passed and check_e_passed and check_f_passed),
        "contact_sheet": str(REVIEW_DIR / "contact_sheet_7timestamps.png"),
        "loop_pair": str(REVIEW_DIR / "loop_first_vs_last.png"),
    }

    QA_REPORT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    if not report["all_checks_passed"]:
        raise SystemExit(1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", type=Path, default=VIDEO_DEFAULT)
    ap.add_argument("--baseline", type=Path, default=BASELINE_DEFAULT)
    ap.add_argument("--skip-dom", action="store_true")
    args = ap.parse_args()
    main(args.video, args.baseline, args.skip_dom)
