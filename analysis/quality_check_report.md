# Quality Check Report — Angel One DRA Instagram Reel

## 1. Stream & Format Verification (`ffprobe` + `ebur128`)
- **Final Deliverable:** `output/angel_one_dra_final.mp4` (`38,148,562` bytes / `38.15 MB`)
- **Preview Build:** `output/angel_one_dra_preview.mp4` (`33,526,016` bytes / `33.53 MB`)
- **Video Stream:** H.264, `1080 × 1920` (9:16 vertical), `30 FPS`, `47.509s` (`1425` frames), `~6.42 Mbps` overall bitrate
- **Audio Stream:** AAC, `48,000 Hz`, Stereo (`2 channels`)
- **Loudness (`ebur128`):** Integrated `-14.6 LUFS`, LRA `2.7 LU`, True Peak `-1.5 dBFS` (zero clipping)

## 2. Visual & Editorial Quality Checks Performed
1. **First Three Seconds & Hook (`0.00s–7.10s`):**
   - Verified `pose_scroll.png` scrolling feed + masked `"SIRF REELS / BANA RAHE HO?"` reveal + expanding phone frame + screen-break impact into `pose_surprised.png` and `"REFERRAL OPPORTUNITY BHI CHECK KARO!"`.
2. **Character Consistency & Cutout Cleanliness:**
   - Verified all 8 transparent RGBA sprites (`pose_scroll`, `pose_surprised`, `pose_pointing`, `pose_explaining`, `pose_relaxed`, `pose_serious`, `pose_confident`, `pose_three_quarter`) preserve identical 21+ adult design (tan skin, curly black hair with side fade, stud earrings, silver pendant necklace, oversized cream sweatshirt, dark pants) and bold dark outlines.
   - Driven by per-frame voice RMS energy (`analysis/voice_envelope.json`) for continuous breathing and subtle speaking movement.
3. **Brand, Dashboard & Compliance Accuracy:**
   - Verified official `AngelOne®` logo downloaded from `angelone.in/dra` (`assets/brand/angel-one-logo.png`).
   - Verified Partner Dashboard is explicitly badged `ILLUSTRATIVE INTERFACE` with zero fabricated earnings/user counts.
   - Verified `30 DAYS` account opening window, `EXISTING / POTENTIAL ANGEL ONE CLIENTS ARE NOT ELIGIBLE`, and `NO GUARANTEED INCOME / NO TRADING INDUCEMENT / NO INVESTMENT ADVICE` statements are clear and readable.
   - Verified SEBI market risk disclaimer (`Investments in securities market are subject to market risks. Read all related documents carefully before investing.`) and `QR / LINK` placeholder slot stay readable for the full 7-second finale within Instagram Reel safe margins.

## 3. Issues Caught in Preview & Fixed for Final Render
1. **Scene 01 Phone Portal Overlap:** Adjusted `phoneScale` and vertical anchor (`top: 64%`) so the expanding phone border frames the character without slicing across `"SIRF REELS"`.
2. **Scene 02 Card Pacing:** Shifted `CREATOR → REFERRAL → INTERESTED PERSON` entrance earlier (`frame 24`) to remove mid-frame waiting space.
3. **Scene 03 SVG Connector & Hand Framing:** Clamped the vertical SVG connector line (`y2 = 640 * lineProgress`) strictly between Step 01 and Step 06 and shifted character offset inward (`xOffset = -215`) so no fingers are cropped.
4. **Scene 04 Sprite Halo & Layout Balance:** Replaced `pose_three_quarter.png` (which had faint backdrop shadow) with razor-clean `pose_relaxed.png` and added the `CREATOR NETWORK` card to balance the left column.
5. **Scene 05 Hand Clipping & CTA Balance:** Adjusted `pose_explaining.png` offset (`xOffset = -145`) so the outstretched hand stays fully visible, and added the `CREATOR TAKEAWAY` card opposite the `angelone.in/dra` + QR slot.
