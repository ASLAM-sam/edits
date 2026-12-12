# Permanent Hero Anime Character Identity Bible

**Status:** PERMANENTLY LOCKED HERO CHARACTER  
**Primary Source of Truth:** `assets/character_master/reference_frames/hero_source_front.png` (`864×1152`, matching `assets/primary/scene-01-shot-01.png` / original `teen_boy_anime_portrait_1797067798406.jpg`)  
**Master Clean Cutout:** `assets/character_master/reference_frames/cutout_primary_hero.png`  
**Legacy Other Character Assets Removed:** All `character.mp4` frames and non-hero character cutouts were purged from `assets/character_master/`.

---

## 1. Visual Identity Specifications

### Head & Face
- **Style & Age:** Mature 21+ young adult stylized 2D anime illustration with clean tapered jawline, calm slightly indifferent/confident gaze, thick variable-weight outlines (`#1A151B`), and studio cel shading.
- **Skin Tone:** Warm caramel tan `#E0A47B` / `#E2A67C`, soft lower jaw shadow `#D2966F`, lip/chin shadow `#C48058`, eyelid blink tone `#DF9F75`.
- **Eyes & Eyebrows:** Calm half-lidded espresso-black irises `#141114` with crisp catchlights, clean white sclera `#FFFFFF`, medium-thick dark eyebrows (`y=246` on `864×1152`), centered at `left=(384,272)` and `right=(480,272)`.
- **Ears & Jewelry:** Rounded anime ears with solid black stud earrings in both lobes + thin V-shaped silver chain necklace (`#9DA2AE`) with dark round pendant (`#23202A`).

### Hair & Clothing
- **Hair:** Fluffy, messy curly charcoal-black hair (`#262324`) with curved locks/bangs over the forehead and darker undercut temple fade (`#1B1A1E`).
- **Sweatshirt:** Oversized beige-cream crewneck sweatshirt (`#E5D5BC`) with ribbed collar, ribbed cuffs/hem, natural folded sleeves, and crisp cel-shaded creases.
- **Pants:** Dark charcoal-black casual trousers (`#232222`).

---

## 2. Permanent Hybrid Asset Architecture (`assets/character_master/`)

`MasterCharacter.tsx` drives a **hybrid painted-anime rig** locked directly to the `864×1152` RGBA artwork of this single hero character:
- **Base Artwork & Seamless Mouth Plates (`tools/remotion-studio/public/character_master/`):** Clean RGBA poses + horizontal skin-interpolated lip-sync base plates (`lip_bases/`) so spoken words never leave static resting-mouth corners behind.
- **Phoneme Lip-Sync & Natural Blinking:** Uses Rhubarb Lip Sync `mouthCues` (`MasterLipSync.ts`) mapped across all 10 anime viseme shapes (`MasterMouth.tsx`) at exact `864×1152` coordinates (`cx=432, cy=356`), paired with periodic natural eyelid blinks.
- **Zero-Jitter Motion Rules (`MasterPresets.ts`, `CharacterAnimationWrapper.tsx`):** Smooth eased entrances (`Gesture -> Hold -> Speak -> React -> Settle`), subtle `0.4%` organic breathing, slight speech nod strictly while speaking, zero random transforms or shakes.

| Folder / File | Verified Contents |
|---|---|
| `character_bible.md` & `character_identity.json` | Permanent character lock, exact hex palette, calibrated `864×1152` face anchors |
| `reference_frames/` | `hero_source_front.png`, `hero_closeup_moody.png`, `hero_three_quarter.png`, `cutout_primary_hero.png`, and `hero_character_lock.md` |
| `poses/` | `17` transparent `864×1152` RGBA hero poses (`01_front_neutral.png` .. `17_final_waving_pose.png`) |
| `expressions/` | `9` transparent `864×1152` RGBA hero expression assets (`01_neutral.png` .. `09_serious_explaining.png`) |
| `mouth_shapes/` | `10` transparent RGBA Rhubarb viseme mouth PNGs (`01_closed.png` .. `10_resting.png`) |
| `body_parts/` | `15` isolated RGBA painted layers segmented from `hero_source_front.png` (`head`, `hair`, `eyes`, `eyelids`, `eyebrows`, `nose`, `mouth`, `jaw`, `neck`, `torso`, `shoulders`, `arms`, `hands`, `sweatshirt`, `accessories`) |
| `gestures/` | `6` transparent `864×1152` RGBA gesture poses (`01_one_hand_presenting.png` .. `06_waving.png`) |
| `character_model_sheet/` | `turn_01_front.png` .. `turn_05_side_right.png`, `turnaround_sheet.png`, `master_model_sheet.png`, `consistency_comparison_sheet.png`, and `consistency_report.json` |
| `animations/` & `remotion_components/` | `MasterCharacter.tsx`, `MasterMouth.tsx`, `MasterLipSync.ts`, `MasterPresets.ts`, `CharacterAnimationWrapper.tsx`, `character_presets.json` |
| `preview/` | `character_demo.mp4` (`1080×1920`, `30 FPS`, H.264, `24.51s`, AAC `48 kHz`), `demo_sample_speech.wav`, `demo_lipsync_cues.json`, `CharacterDemoVideo.tsx` |
| `check_character_consistency.py` | Automated identity, alpha, crop, proportion, and palette consistency validator |

## 3. Mandatory Future Rule

For EVERY future video in this workspace:
- Use ONLY `<MasterCharacter />` / `<CharacterAnimationWrapper />` from `tools/remotion-studio/src/character_master/` and the assets inside `assets/character_master/`.
- Never generate or swap in a different character design; only change expression, mouth/lip-sync cues, pose, viewAngle, headTiltDeg, and placement.
