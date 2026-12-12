# Voiceover Synchronization Report — Angel One DRA Reel

- **Master Audio File:** `References/angel_one_dra_voiceover.mp3`
- **Codec / Format:** MP3, 44,100 Hz, Mono, 131 kbps
- **Actual Narration Duration:** `43.73s` (speech ends at `42.92s`, followed by a `4.58s` music + CTA hold to `47.50s` = `1425` frames @ `30 FPS`)
- **Loudness & Mastering:** Mixed with custom 116 BPM upbeat tech instrumental (`bgm_tech_upbeat.wav`), sidechain-ducked beneath narration (`threshold=0.025, ratio=6`), punctuated by 15 timed SFX hits, and loudness-normalized (`output_i = -14.60 LUFS`, `output_tp = -1.50 dBTP`, zero clipping).

## Word-Synced Event Alignment (Whisper + FFmpeg `silencedetect`)

| Timestamp | Frame (30fps) | Spoken Phrase | Synchronized Visual & Audio Event |
| :--- | :--- | :--- | :--- |
| `0.00s` | `0` | `"Sun bhai, paisa kamana hai..."` | Scene 01 opens (`pose_scroll.png`), cyber-grid parallax + bass hit |
| `1.22s` | `37` | `"...paisa kamana hai..."` | Kinetic badge `"SIRF REELS BANA RAHE HO?"` masked reveal |
| `3.28s` | `98` | `"...reels hi scroll karta rahega?"` | Riser + phone frame zoom push-in |
| `4.82s` | `145` | `"Ek simple referral opportunity hai."` | Screen-breaking flash, snap to `pose_surprised.png`, `"REFERRAL OPPORTUNITY BHI CHECK KARO!"` + bass impact |
| `7.10s` | `213` | `"Angel One ka account refer kar..."` | Scene 02 wipe, official `AngelOne®` logo + `"DRA PROGRAMME"` + chime |
| `9.14s` | `274` | `"...har successful eligible referral..."` | Flow diagram `CREATOR → REFERRAL → INTERESTED PERSON` animates |
| `11.35s` | `341` | `"...kama sakta hai 150 rupaye."` | `₹150` Eligible Referral card springs in + chime |
| `14.62s` | `439` | `"...100 rupaye ka bonus!"` | `+₹100` Friend Bonus card springs in + chime |
| `16.10s` | `483` | `"Process bhi simple hai."` | Scene 03 whoosh, 3D Eligibility Panel (`EXISTING ANGEL ONE CLIENT`) |
| `17.68s` | `530` | `"Interested friend ko refer kar..."` | 6-Step DRA Workflow Steps 1–4 sequential SVG draw + UI clicks |
| `21.28s` | `638` | `"...eligibility aur verification complete..."` | Steps 5–6 + verification checkmark lock + success chord |
| `25.15s` | `755` | `"Matlab khud bhi refer kar, apne friends..."` | Scene 04 whoosh, Creator network + `30 DAYS` calendar milestone + Exclusion notice |
| `29.80s` | `894` | `"Aage bhi aise aur referral opportunities..."` | Calm transition to `pose_serious.png`, 3 Trust/Compliance cards (`NO GUARANTEED INCOME / NO TRADING INDUCEMENT / NO INVESTMENT ADVICE`) |
| `36.10s` | `1083` | `"Interested hai? To abhi mujhe DM kar REFER."` | Scene 05 whoosh, Illustrative DRA Dashboard (no fake earnings) + `DM "REFER"` ping at `37.82s` |
| `40.48s` | `1214` | `"Chalo bhai, reels ke saath referrals bhi!"` | `pose_confident.png` final pose + `angelone.in/dra` + CTA + QR/Link slot + readable SEBI disclaimer (`40.48s–47.50s`) |
