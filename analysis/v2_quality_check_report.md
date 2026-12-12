# V2 Quality Check & Corrections Report

## 1. Stream & Format Verification (`output/angel_one_referral_v2.mp4`)
- **Resolution / Aspect Ratio:** `1080 × 1920` (9:16 vertical)
- **Frame Rate & Codec:** `30 FPS` (`30/1`), H.264 (`24.29 MB`, `45.803s` / `1374` frames)
- **Audio:** AAC Stereo, `48,000 Hz`, `-14.4 LUFS` integrated, `-1.5 dBFS` true peak
- **V1 Backup Preserved:** `output/angel_one_dra_preview.mp4`, `output/angel_one_dra_final.mp4`, and all V1 scene components remain intact.

## 2. What Was Corrected from V1
1. **New Rigged Character Replacing V1 Sprites:**
   - Replaced V1's static raster PNGs with a freshly built, layered SVG 2D anime character (`src/character/RiggedAnimeCharacter.tsx`) derived directly from `References/anime_illustration_brief.pdf` (21+ jawline, tan skin, messy voluminous curly black hair with bangs & side fade, black eyes, small dark eyebrows, black stud earrings, connected thin silver necklace with round dark pendant, oversized cream sweatshirt with ribbed collar/hem, dark pants, bold outlines).
   - Separate articulated layers for head, jaw, neck, eyes/pupils, blinking eyelids, eyebrows, 9-shape mouth rig, torso, shoulders, left/right arms, and hands (`scroll_phone`, `gesture_open`, `point_right`, `phone_demo`, `point_dm`, `relaxed_pockets`).
2. **True Phoneme/Viseme Lip Synchronization:**
   - Installed **Rhubarb Lip Sync v1.14.0** locally (`tools/rhubarb/`) and generated acoustic mouth cues (`analysis/lipsync_cues.json`) against `angel_one_dra_voiceover.mp3` + `angel_one_dra_script.txt`.
   - Built `src/character/lipsync.ts` and `src/character/MouthShapes.tsx` supporting all 9 visemes (`A, B, C, D, E, F, G, H, X`) plus jaw movement.
   - Caught and fixed a Remotion `<Sequence>` local-frame offset bug during visual QC by adding `sceneStartFrame` so Scenes 2–6 read global audio time; verified in rendered frames that mouth opens accurately during speech (`0.3s`, `1.7s`, `38.5s`) and closes cleanly during pauses (`1.1s`, `40.2s`, `44.5s`).
3. **Eliminated Unnatural Jitter & Improved Framing:**
   - Removed all per-frame `voiceTilt` / `voiceBob` shaking. Replaced with slow organic idle breathing, natural 3.2s periodic blinking, directional pupil tracking, and critically damped `spring()` pose transitions (`Gesture → Hold → Speak → Settle`).
   - Enlarged character screen presence (`scale 1.40–1.70`) with waist-up, close-up push-ins, and split character+UI compositions without covering eyes or mouth.
4. **Script-Matched Casual Referral Creative & Emotions:**
   - Replaced V1's 6-step DRA explainer with a casual 6-scene referral flow matching Bunty's narration (`SUN BHAI! / PAISA KAMANA HAI?` → `REFER & EARN + AngelOne®` → `₹150 / ₹100` animated counters → `REFER / ACCOUNT OPENING / ELIGIBILITY CHECK` phone demo → `FRIENDS KO BHI BATAO / MORE OPPORTUNITIES COMING` → `Instagram DM: REFER` + `REELS KE SAATH REFERRALS BHI!` + readable eligibility/market-risk qualification).
   - Synced character expressions across all 9 required emotional beats (`playful_surprised`, `teasing_brow`, `confident_smile`, `excited`, `happy_surprised`, `informative`, `optimistic`, `friendly_direct`, `relaxed_smile`).
5. **Real SFX Pack Integration & Library:**
   - Built `asset_library.json` (753 assets) and `sfx_usage_history.json`, selecting 14 clean, non-repeating SFX from `References/1000+PRO SFX/` mixed under `-14.4 LUFS` sidechain-ducked audio.
