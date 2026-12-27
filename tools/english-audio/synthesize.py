#!/usr/bin/env python3
"""Synthesise WAV clips with Kokoro-82M (Phase 2C).

Reads a JSON list of {id, tts} items and writes one 24 kHz WAV per id.
Long inputs may split into several chunks — they are concatenated, never
truncated. A text that starts with the lead-in is written without it.
Called by generate-clips.mjs with the project's Kokoro venv; never bundled
into the game.
"""
import argparse
import json
import os

import numpy as np
import soundfile as sf
from kokoro import KPipeline

RATE = 24000
FRAMES_PER_SECOND = 100


def after_lead_in(chunk) -> np.ndarray:
    """What is said after the lead-in, cut at the quietest moment of the pause between them.

    The voice reports when it says each token: the lead-in's word, its full stop, the next word.
    """
    lead_in, full_stop, word = chunk.tokens[:3]
    if full_stop.text != '.':
        raise ValueError(f'no lead-in before {word.text!r}')
    audio = chunk.audio.numpy()
    size = RATE // FRAMES_PER_SECOND
    pause = range(
        int(lead_in.end_ts * FRAMES_PER_SECOND), int(word.start_ts * FRAMES_PER_SECOND) + 1
    )
    quietest = min(pause, key=lambda i: float((audio[i * size : (i + 1) * size] ** 2).mean()))
    return audio[quietest * size :]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--items', required=True, help='JSON list of {id, tts}')
    parser.add_argument('--out', required=True, help='WAV output dir')
    parser.add_argument('--lead-in', required=True, help='said before single words, then cut off')
    parser.add_argument('--voice', default='af_heart')
    parser.add_argument('--speed', type=float, default=0.9)
    args = parser.parse_args()

    with open(args.items, encoding='utf-8') as f:
        items = json.load(f)
    os.makedirs(args.out, exist_ok=True)
    pipe = KPipeline(lang_code='a')  # American English
    for item in items:
        chunks = list(pipe(item['tts'], voice=args.voice, speed=args.speed))
        audio = [chunk.audio.numpy() for chunk in chunks]
        if item['tts'].startswith(args.lead_in):
            audio[0] = after_lead_in(chunks[0])
        sf.write(os.path.join(args.out, f"{item['id']}.wav"), np.concatenate(audio), RATE)
    print(f"synthesized {len(items)} wavs")


if __name__ == '__main__':
    main()
