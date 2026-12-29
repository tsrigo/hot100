"""
Studio Acoustic Audio Mixer for AlgoStep Whiteboard/Tablet-Sketch Explainer Films.
Synthesizes:
  1. Warm acoustic thinking score (felt piano chords + gentle nylon pluck + pizzicato bass),
     adapting energy across acts with deliberate quiet breaths.
  2. Event-timed procedural foley (felt-tip/graphite drawing texture, highlighter sweep,
     tactile pen tap, water fill shimmer, scribble-out scratch, paper camera pan, final red-circle chime).
  3. Neural TTS voice track with smooth sidechain ducking (-10 dB under voice) + gentle EQ.
  4. Writes 44.1kHz stereo 16-bit WAV ready for FFmpeg two-pass loudnorm (-14 LUFS).
"""
import json
import math
import sys
import wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100


def read_mono_wav(path):
    with wave.open(path, "rb") as wf:
        assert wf.getnchannels() == 1 and wf.getframerate() == SR and wf.getsampwidth() == 2, path
        raw = wf.readframes(wf.getnframes())
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def bandpass(sig, lo, hi, order=3):
    sos = butter(order, [lo / (SR / 2), min(0.98, hi / (SR / 2))], btype="band", output="sos")
    return sosfilt(sos, sig)


def lowpass(sig, cutoff, order=3):
    sos = butter(order, min(0.98, cutoff / (SR / 2)), btype="low", output="sos")
    return sosfilt(sos, sig)


def highpass(sig, cutoff, order=2):
    sos = butter(order, cutoff / (SR / 2), btype="high", output="sos")
    return sosfilt(sos, sig)


def felt_piano_note(freq, dur, vel=1.0):
    """Warm soft felt-piano / acoustic Rhodes timbre with gentle hammer thump."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # Soft attack + exponential warm decay
    env = (1.0 - np.exp(-t / 0.018)) * np.exp(-t / (0.65 + 1.4 / max(1.0, freq / 160.0)))
    # Fundamental + warm 2nd/3rd harmonics with slight detune
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + 0.34 * np.sin(2 * np.pi * freq * 2.001 * t) * np.exp(-t / 0.55)
        + 0.12 * np.sin(2 * np.pi * freq * 3.002 * t) * np.exp(-t / 0.30)
        + 0.04 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t / 0.16)
    )
    # Soft felt hammer thud (very subtle)
    rng = np.random.default_rng(int(freq * 100))
    thump = lowpass(rng.standard_normal(n).astype(np.float32), 450) * np.exp(-t / 0.014) * 0.08
    out = (sig * env + thump) * vel
    return lowpass(out, 2600)


def pizz_bass_note(freq, dur, vel=1.0):
    """Warm walking pizzicato upright bass note."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    env = (1.0 - np.exp(-t / 0.008)) * np.exp(-t / 0.38)
    sig = (
        1.0 * np.sin(2 * np.pi * freq * t)
        + 0.45 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.20)
        + 0.15 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t / 0.10)
    )
    return lowpass(sig * env * vel, 900)


def synth_music(total_samples, acts, key_idx=0):
    """Generate a tasteful, warm acoustic thinking score across 4 gentle keys (F / C / G / D)."""
    left = np.zeros(total_samples, dtype=np.float32)
    right = np.zeros(total_samples, dtype=np.float32)
    # Transpose gently by semitone ratios so consecutive videos stay fresh
    semitones = [0, -5, 2, -3][key_idx % 4]
    ratio = 2.0 ** (semitones / 12.0)
    base_chords = [
        (87.31, [174.61, 220.00, 261.63, 329.63, 392.00]),   # Fmaj7/9
        (73.42, [146.83, 220.00, 261.63, 329.63, 349.23]),   # Dm9
        (116.54, [233.08, 293.66, 349.23, 440.00, 523.25]),  # Bbmaj7
        (130.81, [196.00, 261.63, 329.63, 440.00, 392.00]),  # C6
    ]
    chords = [(b * ratio, [n * ratio for n in ns]) for b, ns in base_chords]
    beat = 0.62  # ~96.8 BPM relaxed thinking pulse
    bar = beat * 4
    total_dur = total_samples / SR

    # Check if timestamp falls in a quiet/dramatic act (tension or silence breath)
    def act_gain(sec):
        for a in acts:
            if a["start"] <= sec <= a["end"]:
                if a.get("mood") == "quiet":
                    return 0.25
                if a.get("mood") == "tense":
                    return 0.65
                if a.get("mood") == "bright":
                    return 1.05
                if a.get("mood") == "finale":
                    return 1.15
        return 0.85

    t_bar = 0.0
    idx = 0
    while t_bar < total_dur - 0.5:
        bass_f, notes = chords[idx % len(chords)]
        g = act_gain(t_bar)
        # Soft chord pad on beat 1
        for k, f in enumerate(notes[:4]):
            onset = int((t_bar + k * 0.035) * SR)
            note = felt_piano_note(f, min(bar * 1.15, total_dur - t_bar), vel=0.048 * g)
            end = min(total_samples, onset + len(note))
            if end > onset:
                pan = 0.35 + 0.1 * k
                left[onset:end] += note[: end - onset] * (1.0 - pan * 0.45)
                right[onset:end] += note[: end - onset] * (0.55 + pan * 0.45)
        # Gentle arpeggio pluck on beats 2, 2.5, 3.5
        arp_pattern = [(1.0, 2, 0.036), (1.5, 3, 0.028), (2.5, 4, 0.034), (3.0, 1, 0.024)]
        for b_off, n_idx, vel in arp_pattern:
            t_n = t_bar + b_off * beat
            if t_n >= total_dur - 0.3:
                continue
            onset = int(t_n * SR)
            note = felt_piano_note(notes[n_idx], 1.35, vel=vel * g)
            end = min(total_samples, onset + len(note))
            if end > onset:
                pan = 0.25 if n_idx % 2 == 0 else 0.75
                left[onset:end] += note[: end - onset] * (1.0 - pan * 0.4)
                right[onset:end] += note[: end - onset] * (0.6 + pan * 0.4)
        # Walking pizzicato bass on beats 1 and 3
        for b_off, mult in [(0.0, 1.0), (2.0, 1.5 if idx % 2 == 0 else 1.25)]:
            t_b = t_bar + b_off * beat
            if t_b >= total_dur - 0.2:
                continue
            onset = int(t_b * SR)
            bn = pizz_bass_note(bass_f * mult, 0.9, vel=0.075 * g)
            end = min(total_samples, onset + len(bn))
            if end > onset:
                left[onset:end] += bn[: end - onset] * 0.95
                right[onset:end] += bn[: end - onset] * 0.95
        t_bar += bar
        idx += 1

    # Gentle warm fade-in and fade-out
    fi = min(int(1.2 * SR), total_samples)
    fo = min(int(2.2 * SR), total_samples)
    left[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    right[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    left[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    right[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    return left, right


def add_foley(left, right, events):
    total = len(left)
    for idx, ev in enumerate(events):
        t0 = float(ev.get("t", 0.0))
        kind = ev.get("type", "tap")
        dur = float(ev.get("dur", 0.35))
        pan = float(ev.get("pan", 0.5))  # 0=left, 1=right
        onset = max(0, int(t0 * SR))
        if onset >= total:
            continue
        rng = np.random.default_rng(1000 + idx * 31)

        if kind == "draw":
            # Soft graphite/felt-tip stroke on warm matte paper
            n = max(1200, int(dur * SR))
            t = np.arange(n, dtype=np.float32) / SR
            noise = rng.standard_normal(n).astype(np.float32)
            grain = bandpass(noise, 1100, 3800, order=3)
            # Subtle hand speed modulation
            mod = 0.65 + 0.35 * np.sin(2 * np.pi * (4.5 + (idx % 3)) * t)
            env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.55
            sig = grain * mod * env * 0.085
        elif kind == "highlight":
            # Broader, softer felt highlighter sweep
            n = max(2000, int(dur * SR))
            t = np.arange(n, dtype=np.float32) / SR
            noise = rng.standard_normal(n).astype(np.float32)
            sig = bandpass(noise, 450, 1500, order=3) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * 0.11
        elif kind == "tap":
            # Soft warm pad touch-down "tok"
            n = int(0.09 * SR)
            t = np.arange(n, dtype=np.float32) / SR
            sig = (np.sin(2 * np.pi * (240 - 90 * t / 0.09) * t) * np.exp(-t / 0.016)) * 0.14
        elif kind == "water":
            # Gentle shimmering water fill (harmonic droplets + soft filtered breeze)
            n = max(4000, int(dur * SR))
            t = np.arange(n, dtype=np.float32) / SR
            env = (1.0 - np.exp(-t / 0.04)) * np.exp(-t / max(0.18, dur * 0.55))
            sweep_f = 520 + 260 * np.clip(t / dur, 0, 1)
            tone = 0.55 * np.sin(2 * np.pi * sweep_f * t) + 0.30 * np.sin(2 * np.pi * sweep_f * 1.5 * t)
            shimmer = bandpass(rng.standard_normal(n).astype(np.float32), 1600, 4200) * 0.18
            sig = (tone * 0.06 + shimmer * 0.05) * env
        elif kind == "scribble":
            # Rapid back-and-forth scratch + low muted thud
            n = max(4000, int(dur * SR))
            t = np.arange(n, dtype=np.float32) / SR
            noise = bandpass(rng.standard_normal(n).astype(np.float32), 900, 3200)
            osc = np.abs(np.sin(2 * np.pi * 8.5 * t)) ** 0.6
            thud = np.sin(2 * np.pi * 115 * t) * np.exp(-t / 0.07) * 0.16
            env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.4
            sig = noise * osc * env * 0.13 + thud
        elif kind == "pan":
            # Soft air / paper glide when camera moves across the whiteboard
            n = max(4000, int(dur * SR))
            t = np.arange(n, dtype=np.float32) / SR
            noise = bandpass(rng.standard_normal(n).astype(np.float32), 260, 1100, order=2)
            env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.3
            sig = noise * env * 0.075
        elif kind == "circle":
            # Crisp red circle stroke + subtle resolving glockenspiel/harp bell
            n = max(8000, int(max(dur, 1.1) * SR))
            t = np.arange(n, dtype=np.float32) / SR
            stroke_n = int(min(dur, 0.55) * SR)
            sig = np.zeros(n, dtype=np.float32)
            if stroke_n > 0:
                ts = t[:stroke_n]
                gr = bandpass(rng.standard_normal(stroke_n).astype(np.float32), 1100, 3400)
                sig[:stroke_n] += gr * np.sin(np.pi * ts / (stroke_n / SR)) * 0.09
            # Warm harp/bell chord (F5 + A5 + C6)
            for k, f in enumerate([698.46, 880.00, 1046.50]):
                delay = int((0.18 + k * 0.06) * SR)
                if delay < n:
                    tc = t[: n - delay]
                    sig[delay:] += np.sin(2 * np.pi * f * tc) * np.exp(-tc / 0.55) * 0.055
        else:
            continue

        end = min(total, onset + len(sig))
        seg = sig[: end - onset]
        lg = math.sqrt(max(0.0, 1.0 - pan))
        rg = math.sqrt(max(0.0, pan))
        left[onset:end] += seg * lg
        right[onset:end] += seg * rg


def main():
    spec_path = sys.argv[1]
    out_wav = sys.argv[2]
    spec = json.load(open(spec_path, "r", encoding="utf-8"))
    total_dur = float(spec["duration"])
    total_samples = int(math.ceil(total_dur * SR))

    voice = np.zeros(total_samples, dtype=np.float32)
    speech_mask = np.zeros(total_samples, dtype=np.float32)

    for cue in spec["cues"]:
        clip = read_mono_wav(cue["wav"])
        # Clean subtle highpass (<75Hz) and peak normalization per clip
        clip = highpass(clip, 75)
        peak = float(np.max(np.abs(clip))) or 1.0
        clip = clip * (0.68 / peak)
        onset = int(round(float(cue["start"]) * SR))
        end = min(total_samples, onset + len(clip))
        if end > onset:
            voice[onset:end] += clip[: end - onset]
            # Mark active speech envelope for smooth music ducking
            pad_pre = max(0, onset - int(0.09 * SR))
            pad_post = min(total_samples, end + int(0.16 * SR))
            speech_mask[pad_pre:pad_post] = 1.0

    # Smooth ducking envelope (lowpass speech_mask at ~2.5Hz)
    duck_env = lowpass(speech_mask, 2.8, order=2)
    duck_env = np.clip(duck_env, 0.0, 1.0)
    music_gain = 1.0 - 0.68 * duck_env  # ducks music by ~10 dB whenever narrator speaks

    m_left, m_right = synth_music(total_samples, spec.get("acts", []), int(spec.get("keyIdx", 0)))
    m_left *= music_gain
    m_right *= music_gain

    f_left = np.zeros(total_samples, dtype=np.float32)
    f_right = np.zeros(total_samples, dtype=np.float32)
    add_foley(f_left, f_right, spec.get("events", []))

    # Combine stereo: voice centered + music stereo + panned foley
    mix_l = voice * 0.92 + m_left * 0.95 + f_left * 0.90
    mix_r = voice * 0.92 + m_right * 0.95 + f_right * 0.90

    # Soft limiter to keep clean headroom before FFmpeg two-pass loudnorm
    mix_l = np.tanh(mix_l * 1.05) * 0.90
    mix_r = np.tanh(mix_r * 1.05) * 0.90

    stereo = np.empty(total_samples * 2, dtype=np.int16)
    stereo[0::2] = np.clip(mix_l * 32767.0, -32768, 32767).astype(np.int16)
    stereo[1::2] = np.clip(mix_r * 32767.0, -32768, 32767).astype(np.int16)

    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo.tobytes())

    print(f"Mixed audio: {total_dur:.2f}s stereo 44.1kHz -> {out_wav}")


if __name__ == "__main__":
    main()
