# Scene 01 - Shot 01: 2D Anime-Style Illustration Setup

This workspace is set up for your **2D Anime-Style Character Design & Composition Brief** (`SCENE 01 - SHOT 01`).

## Directory Structure

- `index.html`, `styles.css`, `app.js` — Interactive Visual Brief & Reference Sheet web app matching the dark-purple brief aesthetic. Includes:
  - Live artwork & variation switcher
  - Editable **Style**, **Character**, and **Composition** tracks (so you can swap in your custom character/style details anytime)
  - One-click prompt builder & JSON/Markdown brief export
- `brief/scene-01-shot-01.json` — Structured specification for Scene 01, Shot 01 (format, style, framing, background, palette, and track details).
- `brief/character-brief.md` — Clean Markdown documentation of the Character Design & Composition Brief.
- `prompts/generation-prompts.md` — Structured AI image generation prompts for the primary shot, variations, and a reusable template.
- `assets/primary/` — Primary generated character illustration (`scene-01-shot-01.png`).
- `assets/variations/` — Pose and lighting variations (`three-quarter.png`, `closeup-moody.png`).

## Quick Start

Open `index.html` in a browser (or serve locally with `npx serve .` / `python -m http.server`) to view the reference sheet, inspect the generated character art, and customize your character/style specs.

## Character animation

The Instagram Reel pipeline (`tools/remotion-studio/src/v3/AngelOneReelLocked.tsx`) renders the character as a deterministic, split-layer 2D rig locked to a single fixed anchor so the silhouette never changes size, crop, or redraws frame-to-frame:

1. **Locked Master & Split Layers (`assets/character/master.png`, `assets/character/layers/`):**
   - `master.png`: Approved waist-up transparent `864×1152` RGBA portrait.
   - `layers/`: `body.png`, `head.png`, `hair.png`, `eyes_open.png`, `eyes_closed.png`, `eyebrows.png`, pre-drawn sentence-boundary pose layers under `layers/poses/`, and all 9 Rhubarb mouth shapes (`mouth_X.png`, `mouth_A.png`–`mouth_H.png`).
   - Built reproducibly by `scripts/build_locked_character_layers.py`.
2. **Lip Sync (16 kHz WAV → Rhubarb → 30 FPS Frame Timeline):**
   - `ffmpeg` extracts `16 kHz` mono PCM WAV (`analysis/voice_16k_mono.wav`).
   - Open-source Rhubarb Lip Sync outputs `analysis/rhubarb_16k_cues.json`.
   - `scripts/build_lipsync_30fps.py` quantizes cues into frame-accurate `30 FPS` viseme IDs (`analysis/mouth_frames_30fps.json`, `tools/remotion-studio/public/data/mouth_frames_30fps.json`) with a 2-frame minimum hold and closed mouth `X` during silence.
3. **Deterministic Motion & Fixed Anchor (`LockedLayeredCharacter.tsx`):**
   - `CHARACTER_ANCHOR = { x: 540, y: 1925, scale: 1.48 }` stays constant across every scene.
   - Variable `3.2s–4.7s` blinks (`5` frames closed), `~3.0s` sinusoidal body breathing (`±0.85px`), eased `±1° / ±1.65px` head sway (no per-frame random noise), and background/UI-only `6-frame` wipes (`BackgroundWipe6f`, zero white flash or character crossfades).
4. **Automated Validation (`tools/check_video.py`):**
   - Verifies idle outline stability (zero redraw boiling), mouth-region motion vs audio RMS loudness, fixed character anchor consistency across scenes, zero A/V start offset (`ffprobe`), and exports a `12-frame` consecutive face contact sheet (`output/validation_12frames_face.png`) plus `analysis/video_validation_report.json`.
