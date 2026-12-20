"""Render Snowglobe Lane: python scripts/render_christmas_music.py [--ffmpeg path].

The renderer needs NumPy and FFmpeg with libopus; the game only needs the audio files.
All tones are synthesized here from the original score, with no samples.
"""

import argparse
import re
import subprocess
from pathlib import Path

import numpy as np


BPM = 115
RATE = 32000
BEAT = 60 / BPM

# Chord voicings: low pizzicato root and alternate note, then the upper voices.
CHORDS = {
    "D": "D3 A3 F#4 A4 E5",
    "A/C#": "C#3 A3 E4 A4 B4",
    "Bm": "B2 F#3 D4 F#4 A4",
    "G": "G2 D3 E4 G4 B4",
    "Em": "E3 B3 D4 G4 B4",
    "D/F#": "F#3 A3 D4 F#4 A4",
    "A/E": "E3 A3 C#4 E4 B4",
    "D/A": "A2 E3 D4 F#4 A4",
    "Asus": "A2 E3 D4 E4 B4",
    "A": "A2 E3 C#4 E4 B4",
}

# Each token is pitch:length in beats; '-' is a rest. The return through A
# into D resolves across the file boundary, instead of ending on a final chord.
INTRO = [
    ("D", "F#5:1 A5:.5 B5:.5 F#5:1 E5:.5 D5:.5"),
    ("A/C#", "-:.5 E5:.5 F#5:1 A5:1 E5:1"),
    ("Bm", "D5:1 F#5:.5 A5:.5 B5:1 F#5:1"),
    ("G", "G5:1.5 E5:.5 D5:1.5 -:.5"),
]
THEME = [
    ("D", "-:.5 F#5:.5 A5:1 B5:.5 A5:.5 F#5:1"),
    ("A/C#", "E5:1 C#5:.5 E5:.5 F#5:1 A5:1"),
    ("Bm", "B5:1 F#5:.5 A5:.5 D6:1 B5:1"),
    ("G", "A5:.5 G5:.5 E5:1 D5:1.5 -:.5"),
    ("Em", "-:.5 B4:.5 E5:1 G5:1 F#5:.5 E5:.5"),
    ("D/F#", "F#5:1 A5:1.5 E5:.5 D5:1"),
    ("G", "G5:1 B5:.5 A5:.5 E5:1 D5:1"),
    ("Asus", "E5:1 F#5:.5 E5:.5 C#5:1.5 -:.5"),
]
VARIATION = THEME[:4] + [
    ("Em", "E5:.5 G5:.5 B5:1 F#5:1 E5:1"),
    ("D/F#", "D5:.5 F#5:.5 A5:1 B5:1 A5:.5 F#5:.5"),
    ("G", "G5:1 D6:.5 B5:.5 A5:1 G5:.5 E5:.5"),
    ("A", "F#5:1 E5:.5 B4:.5 C#5:1.5 -:.5"),
]
BRIDGE = [
    ("Bm", "D5:1 F#5:1 A5:.5 F#5:.5 B5:1"),
    ("G", "B5:1 A5:.5 G5:.5 E5:1 D5:1"),
    ("D/F#", "F#5:.5 A5:.5 D6:1 A5:1 F#5:1"),
    ("A/E", "E5:1.5 C#5:.5 F#5:1 E5:1"),
    ("Em", "G5:1 E5:.5 B4:.5 D5:1 E5:1"),
    ("G", "G5:1 B5:1.5 A5:.5 E5:1"),
    ("D/A", "F#5:.5 A5:.5 D6:1 E6:.5 D6:.5 A5:1"),
    ("A", "B5:1 A5:1 E5:1.5 -:.5"),
]
RETURN = [
    ("D", "F#5:1 A5:.5 B5:.5 A5:1 E5:1"),
    ("Em", "G5:.5 E5:.5 B4:1 D5:1 E5:1"),
    ("G", "G5:1 B5:1 A5:1 G5:.5 E5:.5"),
    ("D/F#", "F#5:1 A5:1 E5:.5 F#5:.5 D5:1"),
    ("Bm", "D5:1 F#5:.5 A5:.5 B5:1 F#5:1"),
    ("G", "G5:1 B5:.5 A5:.5 E5:1 D5:1"),
    ("Asus", "E5:1 B5:1 A5:1 E5:1"),
    ("A", "C#5:1 E5:.5 A5:.5 E5:1 C#5:.5 E5:.5"),
]
SCORE = INTRO + THEME + VARIATION + BRIDGE + THEME + RETURN

# (frequency multiple, relative level, decay time in seconds).
VOICES = {
    "celesta": [(1, 1, .32), (2.01, .19, .16), (3.99, .09, .12), (5.38, .04, .065)],
    "box": [(1, 1, .13), (2.76, .27, .075), (5.41, .085, .045)],
    "glock": [(1, 1, .47), (2.76, .23, .18), (5.4, .10, .088)],
    "piano": [(1, 1, .50), (1.002, .27, .4), (2.003, .42, .27), (3.01, .17, .18), (4.02, .10, .09)],
    "pizz": [(1, 1, .22), (2, .40, .12), (3, .24, .085), (4, .12, .048), (6, .07, .032)],
}
PITCHES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(note):
    pitch, sharp, octave = re.fullmatch(r"([A-G])(#?)(\d)", note).groups()
    return 12 * (int(octave) + 1) + PITCHES[pitch] + bool(sharp)


def render():
    frames = round(len(SCORE) * 4 * BEAT * RATE)
    mix = np.zeros((frames, 2), dtype=np.float32)
    rng = np.random.default_rng(115)

    def add(signal, at, volume, pan):
        begin = round(at * BEAT * RATE) % frames
        angle = (pan + 1) * np.pi / 4
        stereo = signal[:, None] * (volume * np.array([np.cos(angle), np.sin(angle)]))
        take = min(len(stereo), frames - begin)
        mix[begin:begin + take] += stereo[:take]
        # Wrap instrumental releases and room tails so the seam is continuous.
        mix[:len(stereo) - take] += stereo[take:]

    def play(voice, note, at, length, volume, pan):
        hold = length * BEAT
        ring = {"strings": .24, "celesta": .33, "box": .16, "glock": .49, "piano": .24, "pizz": .1}[voice]
        t = np.arange(round((hold + ring) * RATE)) / RATE
        f = 440 * 2 ** ((note - 69) / 12)
        phase = 2 * np.pi * f * t
        if voice == "strings":
            vibrato = .22 * np.sin(2 * np.pi * 4.6 * t)
            body = (.56 * np.sin(phase + vibrato) + .25 * np.sin(phase * 1.003)
                    + .21 * np.sin(phase * .997) + .22 * np.sin(2 * phase + vibrato)
                    + .095 * np.sin(3 * phase) + .045 * np.sin(4 * phase))
            attack = np.minimum(t / .19, 1)
            envelope = attack * np.clip((hold + ring - t) / ring, 0, 1) ** 2
        else:
            body = sum(weight * np.sin(multiple * phase) * np.exp(-t / decay)
                       for multiple, weight, decay in VOICES[voice] if multiple * f < RATE * .45)
            attack = .023 if voice == "pizz" else .005
            envelope = np.minimum(t / attack, 1) * np.clip((hold + ring - t) / ring, 0, 1) ** 2
        add(body * envelope, at, volume, pan)

    def bells(at, volume, pan):
        t = np.arange(round(.13 * RATE)) / RATE
        phase = rng.uniform(0, 2 * np.pi, 6)
        metal = sum(np.sin(2 * np.pi * f * t + p) for f, p in zip(
            (2131, 3272, 4191, 5147, 6721, 7937), phase
        )) / 6
        air = np.diff(rng.normal(0, .28, len(t) + 1))
        add((metal + air * .22) * np.exp(-t / .029) * np.sin(np.pi * np.minimum(t / .006, .5))
            * np.clip((.13 - t) / .025, 0, 1), at, volume, pan)

    for bar, (chord, phrase) in enumerate(SCORE):
        start = bar * 4
        root, fifth, *upper = map(midi, CHORDS[chord].split())
        for i, note in enumerate((root, *upper)):
            play("strings", note - (12 if i == 3 else 0), start - .04, 4.02,
                 .026 if i else .021, (-.21, -.45, .13, .43)[i])

        for beat, note in ((0, root), (1.5, fifth), (2.5, root), (3.5, fifth)):
            play("pizz", note, start + beat, .34, .15 if beat == 0 else .09, -.12)
        for beat, note in ((.5, upper[0]), (1, upper[1]), (2, upper[2]), (3, upper[1])):
            play("piano", note - 12, start + beat, .64, .072, .14)
        for beat in (0.51, 1.03, 1.52, 2.52, 3.03, 3.53):
            bells(start + beat, .10 if beat in (1.03, 3.03) else .067, .41 if beat < 2 else -.30)

        beat = 0.0
        for i, token in enumerate(phrase.split()):
            note, beats = token.split(":")
            length = float(beats)
            if note != "-":
                pitch = midi(note)
                bridge = 20 <= bar < 28
                play("piano" if bridge and i % 2 == 0 else "celesta", pitch, start + beat,
                     length * .82, .26 if i % 2 == 0 else .22, -.09)
                if i % 2 == 0 or 12 <= bar < 20:
                    play("box", pitch + (12 if pitch <= 79 else 0), start + beat + .018, .22, .074, .30)
                if (bar % 4 == 2 and i == 0) or (bar in (0, 4, 28, 36) and i == 2):
                    play("glock", pitch, start + beat, .42, .083, -.4)
            beat += length
        assert beat == 4, f"Bar {bar + 1} has {beat} beats"

    # Short stereo reflections, not a long cinematic reverb.
    dry = mix.copy()
    for delay, wet in ((.043, .085), (.079, .062), (.139, .04), (.211, .022)):
        mix += wet * np.roll(dry[:, ::-1], round(delay * RATE), axis=0)
    mix *= .62 / np.max(np.abs(mix))
    return np.rint(mix * 32767).astype("<i2")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    target = Path(__file__).resolve().parents[1] / "public/assets/audio/snowglobe-lane.flac"
    target.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg = [args.ffmpeg, "-hide_banner", "-loglevel", "error", "-y"]
    metadata = ["-metadata", "title=Snowglobe Lane", "-metadata", f"BPM={BPM}"]
    subprocess.run([
        *ffmpeg,
        "-f", "s16le", "-ar", str(RATE), "-ac", "2", "-i", "pipe:0",
        "-c:a", "flac", "-compression_level", "8", *metadata, str(target),
    ], input=render().tobytes(), check=True)
    subprocess.run([
        *ffmpeg, "-i", str(target), "-c:a", "libopus", "-b:a", "88k",
        *metadata, str(target.with_suffix(".ogg")),
    ], check=True)
    print(f"Rendered {len(SCORE) * 4 * BEAT:.2f} seconds: {target}")


if __name__ == "__main__":
    main()
