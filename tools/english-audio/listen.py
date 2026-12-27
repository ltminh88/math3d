#!/usr/bin/env python3
"""Hears the recordings by machine and lists the ones that do not say their words.

A small recogniser hears each clip; what it hears differently goes to a larger one, because a
single word is hard to recognise. What both hear differently is printed. Words that sound the
same (pear, pair) are no fault; anything else needs a person's ear, and then perhaps a line in
said-aloud.mjs. Needs a Mac with Apple silicon and its own environment, never the game's:

  uv venv /tmp/listen-venv --python 3.12
  uv pip install --python /tmp/listen-venv mlx-whisper
  /tmp/listen-venv/bin/python tools/english-audio/listen.py        # clips not committed yet
  /tmp/listen-venv/bin/python tools/english-audio/listen.py --all  # every clip, about 20 minutes
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

import mlx_whisper

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
SMALL = 'mlx-community/whisper-small.en-mlx'
LARGE = 'mlx-community/whisper-large-v3-turbo'
NUMBERS = (
    'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen '
    'fifteen sixteen seventeen eighteen nineteen twenty'
).split()
ONE_SPELLING = {'grey': 'gray', 'colour': 'color', 'favourite': 'favorite', 'pajamas': 'pyjamas'}


def recordings() -> dict[Path, str]:
    """Every clip file with the words it should say."""
    clips = {}
    for manifest, folder in (('clips.json', ''), ('clips-look.json', 'look')):
        for clip_id, clip in json.loads((HERE / manifest).read_text())['clips'].items():
            file = REPO / 'public/english-audio' / folder / f"{clip_id}-{clip['hash'][:8]}.mp3"
            if file.exists():  # a Look text may use the CEC recording
                clips[file] = clip['text']
    return clips


def not_committed() -> set[Path]:
    """The new files, whether they are already added to the next commit or not."""
    folder = 'public/english-audio'
    lists = (
        ['ls-files', '--others', '--exclude-standard', folder],
        ['diff', '--cached', '--name-only', '--diff-filter=A', '--', folder],
    )
    return {
        REPO / line
        for args in lists
        for line in subprocess.run(
            ['git', *args], cwd=REPO, check=True, capture_output=True, text=True
        ).stdout.splitlines()
    }


def words(text: str) -> str:
    """The bare words: no marks, no capitals, numbers and spellings in one form."""
    bare = re.sub(r"[^a-z0-9 ]+", ' ', text.lower().replace("'", '')).split()
    named = [NUMBERS[int(w)] if w.isdigit() and int(w) < len(NUMBERS) else w for w in bare]
    return ''.join(ONE_SPELLING.get(w, w) for w in named)


def hear(file: Path, model: str) -> str:
    return mlx_whisper.transcribe(
        str(file), path_or_hf_repo=model, language='en', temperature=0.0,
        condition_on_previous_text=False,
    )['text'].strip()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--all', action='store_true', help='also the committed clips')
    clips = recordings()
    if not parser.parse_args().all:
        fresh = not_committed()
        clips = {file: text for file, text in clips.items() if file in fresh}
    print(f'{len(clips)} recordings to hear')
    doubtful = {f: t for f, t in clips.items() if words(hear(f, SMALL)) != words(t)}
    print(f'{len(doubtful)} go to the larger recogniser')
    for file, text in doubtful.items():
        heard = hear(file, LARGE)
        if words(heard) != words(text):
            print(f'{file.name}: "{text}" is heard as "{heard}"')


if __name__ == '__main__':
    main()
