# hungarian-citizenship-test-prep

A 26-week, one-hour-a-day course that takes a complete beginner to the Hungarian
citizenship exam (alkotmányos alapismeretek): sounds, everyday Hungarian, all 40
official questions with model answers, and timed mock exams.

The model answers were written for this course. They are not official and have not
been checked by a teacher. Compare them with the official textbook.

## Folders

- `content/`: lessons, exam answers and reading texts as plain text. Edit these.
- `site/`: the website (`index.html`, `style.css`, `app.js`).
- `build/`: scripts that turn `content/` into `site/data.json` and `site/audio/`.

## Build

The lesson data and the audio are generated, so they are not in git. Without them
the site does not load. You need Python 3 and ffmpeg:

```sh
python3 -m venv .venv
.venv/bin/pip install sherpa-onnx==1.12.40 numpy
mkdir -p voices
for v in anna imre; do
  curl -L https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-hu_HU-$v-medium.tar.bz2 | tar xj -C voices
done
.venv/bin/python build/make.py voices
```

This takes a few minutes. To rebuild only some lessons, name them:
`.venv/bin/python build/make.py voices 8a,L3`

The voices are Piper `hu_HU` anna and imre (CC0).

## Run

```sh
python3 -m http.server 8000 -d site
```

Then open http://localhost:8000. `site/` works on any static web host after the build.
