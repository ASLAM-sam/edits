import os
import json
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, filtfilt

SR = 44100
TOTAL_DUR = 47.5

OUT_DIR = r"c:\Users\AMAN\Desktop\edits\assets\audio"
SFX_DIR = os.path.join(OUT_DIR, "sfx")
os.makedirs(SFX_DIR, exist_ok=True)

VOICE_MP3 = r"c:\Users\AMAN\Desktop\edits\References\angel_one_dra_voiceover.mp3"


def lowpass(sig, cutoff, order=4):
    b, a = butter(order, cutoff / (0.5 * SR), btype="low")
    return filtfilt(b, a, sig, axis=0)


def highpass(sig, cutoff, order=3):
    b, a = butter(order, cutoff / (0.5 * SR), btype="high")
    return filtfilt(b, a, sig, axis=0)


def save_wav(path, audio):
    audio = np.clip(audio, -0.98, 0.98)
    pcm = (audio * 32767.0).astype(np.int16)
    wavfile.write(path, SR, pcm)


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def synthesize_bgm():
    n_samples = int(TOTAL_DUR * SR)
    t = np.arange(n_samples) / SR
    bgm = np.zeros((n_samples, 2), dtype=np.float64)

    bpm = 116.0
    beat_dur = 60.0 / bpm  # ~0.5172s
    bar_dur = beat_dur * 4  # ~2.069s

    # Warm F#m7 -> Dmaj7 -> Aadd9 -> E6 progression (youthful modern electronic/tech)
    chords = [
        [54, 61, 64, 69],  # F#m7
        [50, 57, 62, 66],  # Dmaj7
        [57, 64, 69, 71],  # Aadd9
        [52, 59, 64, 68],  # E6
    ]
    bass_roots = [42, 38, 45, 40]  # F#2, D2, A2, E2

    n_bars = int(np.ceil(TOTAL_DUR / bar_dur))
    rng = np.random.default_rng(42)

    for bar in range(n_bars):
        bar_start_t = bar * bar_dur
        s0 = int(bar_start_t * SR)
        s1 = min(n_samples, int((bar_start_t + bar_dur) * SR))
        if s0 >= n_samples:
            break
        lt = np.arange(s1 - s0) / SR
        chord = chords[bar % len(chords)]

        # Warm electric-piano / soft synth pad with gentle attack & decay
        env = np.minimum(lt / 0.04, 1.0) * np.exp(-lt * 0.65)
        pad_l = np.zeros_like(lt)
        pad_r = np.zeros_like(lt)
        for idx, note in enumerate(chord):
            hz = midi_to_hz(note)
            # Rich warm tone: fundamental + soft 2nd & 3rd harmonics
            tone = (
                0.70 * np.sin(2 * np.pi * hz * lt)
                + 0.20 * np.sin(2 * np.pi * (hz * 2.002) * lt)
                + 0.08 * np.sin(2 * np.pi * (hz * 0.998) * lt)
            )
            pan = 0.35 if idx % 2 == 0 else 0.65
            pad_l += tone * (1.0 - pan)
            pad_r += tone * pan

        bgm[s0:s1, 0] += pad_l * env * 0.085
        bgm[s0:s1, 1] += pad_r * env * 0.085

        # Soft tight kick on beats 1 and 3 (except calmer Trust section 29.8 - 36.1s)
        in_calm_section = 29.5 <= bar_start_t <= 35.8
        kick_beats = [0, 2] if not in_calm_section else [0]
        for b in kick_beats:
            ks = int((bar_start_t + b * beat_dur) * SR)
            kl = min(int(0.18 * SR), n_samples - ks)
            if kl > 10:
                kt = np.arange(kl) / SR
                freq_sweep = 48.0 + 95.0 * np.exp(-kt * 42.0)
                phase = 2 * np.pi * np.cumsum(freq_sweep) / SR
                kenv = np.exp(-kt * 16.0) * np.minimum(kt / 0.003, 1.0)
                kick = np.sin(phase) * kenv * 0.24
                bgm[ks : ks + kl, 0] += kick
                bgm[ks : ks + kl, 1] += kick

        # Warm sub bass pulse on beats 1, 2.5, 3
        root_hz = midi_to_hz(bass_roots[bar % len(bass_roots)])
        for b in [0.0, 1.5, 2.0, 3.5]:
            if in_calm_section and b not in [0.0]:
                continue
            bs = int((bar_start_t + b * beat_dur) * SR)
            bl = min(int(0.32 * SR), n_samples - bs)
            if bl > 10:
                bt = np.arange(bl) / SR
                benv = np.minimum(bt / 0.012, 1.0) * np.exp(-bt * 6.0)
                sub = (np.sin(2 * np.pi * root_hz * bt) + 0.25 * np.sin(4 * np.pi * root_hz * bt)) * benv * 0.14
                bgm[bs : bs + bl, 0] += sub
                bgm[bs : bs + bl, 1] += sub

        # Subtle modern tech plucks (8th notes) + soft shaker hi-hats
        arp_notes = [chord[1], chord[2], chord[3], chord[2]]
        for step in range(8):
            st = bar_start_t + step * (beat_dur * 0.5)
            ss = int(st * SR)
            if ss >= n_samples:
                break

            # Soft hi-hat on offbeats (steps 1, 3, 5, 7)
            if step % 2 == 1 and not in_calm_section:
                hl = min(int(0.045 * SR), n_samples - ss)
                ht = np.arange(hl) / SR
                noise = rng.standard_normal(hl)
                hat = highpass(noise, 6500) * np.exp(-ht * 75.0) * 0.032
                pan = 0.45 if step % 4 == 1 else 0.58
                bgm[ss : ss + hl, 0] += hat * (1.0 - pan)
                bgm[ss : ss + hl, 1] += hat * pan

            # Delicate tech arp pluck
            if not in_calm_section and step in [0, 2, 3, 4, 6, 7]:
                pl = min(int(0.22 * SR), n_samples - ss)
                if pl > 20:
                    pt = np.arange(pl) / SR
                    ahz = midi_to_hz(arp_notes[step % len(arp_notes)] + 12)
                    penv = np.minimum(pt / 0.004, 1.0) * np.exp(-pt * 14.0)
                    pluck = (np.sin(2 * np.pi * ahz * pt) + 0.3 * np.sin(4 * np.pi * ahz * pt)) * penv * 0.048
                    pan = 0.30 if step % 2 == 0 else 0.70
                    bgm[ss : ss + pl, 0] += pluck * (1.0 - pan)
                    bgm[ss : ss + pl, 1] += pluck * pan

    # Smooth overall fade-in (0.4s) & fade-out (44.3s -> 47.5s)
    fade_in = np.minimum(t / 0.4, 1.0)
    fade_out = np.where(t > 44.3, np.maximum(0.0, 1.0 - (t - 44.3) / 3.0), 1.0)
    bgm *= (fade_in * fade_out)[:, None]

    # Gentle low-pass smoothing so top-end stays warm and leaves room for voice clarity
    bgm = lowpass(bgm, 9500)
    out_path = os.path.join(OUT_DIR, "bgm_tech_upbeat.wav")
    save_wav(out_path, bgm)
    return out_path


def synthesize_sfx():
    rng = np.random.default_rng(7)
    paths = {}

    # 1. Gentle bass hit (0.45s)
    t = np.arange(int(0.45 * SR)) / SR
    f = 46.0 + 75.0 * np.exp(-t * 28.0)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.004, 1.0) * np.exp(-t * 8.5) * 0.65
    p = os.path.join(SFX_DIR, "bass_hit.wav")
    save_wav(p, np.column_stack([sig, sig]))
    paths["bass_hit"] = p

    # 2. Subtle whoosh (0.38s)
    t = np.arange(int(0.38 * SR)) / SR
    noise = rng.standard_normal(len(t))
    whoosh = lowpass(highpass(noise, 300), 2600)
    env = np.sin(np.pi * (t / 0.38)) ** 1.6
    sig = whoosh * env * 0.35
    p = os.path.join(SFX_DIR, "whoosh.wav")
    save_wav(p, np.column_stack([sig * 0.9, sig * 1.0]))
    paths["whoosh"] = p

    # 3. UI click (0.06s)
    t = np.arange(int(0.06 * SR)) / SR
    sig = (np.sin(2 * np.pi * 1350 * t) + 0.5 * np.sin(2 * np.pi * 2400 * t)) * np.exp(-t * 85.0) * 0.32
    p = os.path.join(SFX_DIR, "ui_click.wav")
    save_wav(p, np.column_stack([sig, sig]))
    paths["ui_click"] = p

    # 4. Notification / Chime ping (0.55s)
    t = np.arange(int(0.55 * SR)) / SR
    sig = (
        0.65 * np.sin(2 * np.pi * 880 * t) * np.exp(-t * 8.0)
        + 0.45 * np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 9.5)
    ) * np.minimum(t / 0.004, 1.0) * 0.32
    p = os.path.join(SFX_DIR, "chime.wav")
    save_wav(p, np.column_stack([sig, sig]))
    paths["chime"] = p

    # 5. Smooth riser (0.75s)
    t = np.arange(int(0.75 * SR)) / SR
    f = 220.0 * (2.0 ** (t / 0.75 * 1.5))
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / 0.75) ** 1.8 * np.exp(-np.maximum(0, t - 0.65) * 20.0) * 0.22
    p = os.path.join(SFX_DIR, "riser.wav")
    save_wav(p, np.column_stack([sig, sig]))
    paths["riser"] = p

    # 6. Success confirmation chord (0.70s)
    t = np.arange(int(0.70 * SR)) / SR
    c1 = np.sin(2 * np.pi * 587.33 * t)
    c2 = np.sin(2 * np.pi * 739.99 * t)
    c3 = np.sin(2 * np.pi * 880.00 * t)
    sig = (c1 + 0.8 * c2 + 0.7 * c3) / 2.5 * np.minimum(t / 0.008, 1.0) * np.exp(-t * 5.2) * 0.36
    p = os.path.join(SFX_DIR, "success.wav")
    save_wav(p, np.column_stack([sig, sig]))
    paths["success"] = p

    return paths


def mix_master(bgm_path, sfx_paths):
    # Carefully timed SFX events aligned to Whisper timestamps (not on every animation)
    events = [
        ("bass_hit", 0.02, 0.70),    # Hook open impact
        ("riser",    3.20, 0.45),    # Rising into "reels hi scroll"
        ("bass_hit", 4.82, 0.75),    # Screen expand into "Ek simple referral opportunity"
        ("chime",    7.28, 0.55),    # Official Angel One logo reveal
        ("chime",   11.35, 0.55),    # ₹150 highlight
        ("chime",   14.62, 0.55),    # ₹100 bonus highlight
        ("whoosh",  16.20, 0.50),    # Process transition
        ("ui_click",17.70, 0.45),    # Step 1-2 card pop
        ("ui_click",19.00, 0.45),    # Step 3-4 card pop
        ("success", 21.30, 0.55),    # Eligibility & verification lock
        ("whoosh",  25.22, 0.48),    # Creator network & 30-day condition
        ("ui_click",29.80, 0.35),    # Trust/compliance calm reveal
        ("whoosh",  36.10, 0.52),    # Dashboard reveal
        ("chime",   37.82, 0.60),    # DM "REFER" notification ping
        ("success", 40.48, 0.55),    # Final CTA lock
    ]

    inputs = ["-i", VOICE_MP3, "-i", bgm_path]
    filter_parts = []
    # Pad voiceover to TOTAL_DUR stereo at 44100 Hz
    filter_parts.append(f"[0:a]aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo,apad=whole_dur={TOTAL_DUR}[voice_raw]")
    filter_parts.append("[voice_raw]asplit=2[voice_sc][voice_mix]")
    filter_parts.append(f"[1:a]aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo,volume=0.38[bgm_base]")
    # Sidechain ducking: music ducks cleanly whenever narrator speaks
    filter_parts.append("[bgm_base][voice_sc]sidechaincompress=threshold=0.025:ratio=6:attack=20:release=260:makeup=1[bgm_ducked]")

    sfx_labels = []
    for idx, (kind, ts, vol) in enumerate(events):
        inputs.extend(["-i", sfx_paths[kind]])
        in_idx = idx + 2
        ms = int(round(ts * 1000))
        lbl = f"sfx{idx}"
        filter_parts.append(f"[{in_idx}:a]adelay={ms}|{ms},volume={vol}[{lbl}]")
        sfx_labels.append(f"[{lbl}]")

    all_mix = "[voice_mix][bgm_ducked]" + "".join(sfx_labels)
    n_inputs = 2 + len(events)
    filter_parts.append(f"{all_mix}amix=inputs={n_inputs}:duration=first:normalize=0[pre_norm]")
    # Normalize to ~ -14 LUFS integrated, -1.5 dBTP ceiling, zero clipping
    filter_parts.append("[pre_norm]loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json[master]")

    master_wav = os.path.join(OUT_DIR, "master_mix.wav")
    cmd = [
        "ffmpeg", "-y",
        *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[master]",
        "-t", str(TOTAL_DUR),
        "-c:a", "pcm_s16le",
        master_wav,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg master mix failed:\n{res.stderr}")
    print("Master audio mixed successfully:", master_wav)
    # Print loudnorm summary from stderr
    lines = res.stderr.splitlines()
    for i, line in enumerate(lines):
        if "Parsed_loudnorm" in line or '"input_i"' in line:
            print("\n".join(lines[i : i + 14]))
            break
    return master_wav


if __name__ == "__main__":
    bgm = synthesize_bgm()
    sfx = synthesize_sfx()
    mix_master(bgm, sfx)
