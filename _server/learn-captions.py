# Captions for Code Lab Learn videos, made on this PC (nothing is uploaded).
# Writes lessons/ID.cc.json ([start, end, words] over the whole video) for every
# lessons/ID.json that has no captions yet. --force makes them all again.
#
# Run it with VoiceStudio's Python, which already has faster-whisper and the model:
#   %APPDATA%\VoiceStudio\runtime\project\.venv\Scripts\python.exe _server\learn-captions.py
import base64, glob, json, os, sys, tempfile

from faster_whisper import WhisperModel

HERE = os.path.dirname(os.path.abspath(__file__))
LESSONS = os.path.join(HERE, '..', 'test', 'codelab', 'learn', 'lessons')
MODELS = os.path.join(os.environ['LOCALAPPDATA'], 'OmniVoice', 'hf_cache',
                      'models--deepdml--faster-whisper-large-v3-turbo-ct2', 'snapshots', '*')
# names Whisper would otherwise guess at
HINT = 'A coding lesson in p5.js: createCanvas, function setup, function draw, background, fill, stroke, circle, rect.'


def short(words):
    # a caption ends with a sentence, at a pause, or before it gets too long
    line = []
    for i, w in enumerate(words):
        line.append(w)
        text = ''.join(x.word for x in line).strip()
        after = words[i + 1] if i + 1 < len(words) else None
        if (not after or after.start - w.end > 0.8 or text[-1:] in '.?!'
                or (len(text) > 55 and text[-1:] == ',') or len(text) + len(after.word) > 90):
            yield line[0].start, w.end, text
            line = []


def lines(model, lesson):
    out, at = [], 0.0
    if lesson.get('src'):  # a video that is a file
        found, _ = model.transcribe(os.path.join(LESSONS, lesson['src']), language='en', vad_filter=True,
                                    initial_prompt=HINT, condition_on_previous_text=False, word_timestamps=True)
        return [[round(a, 2), round(b, 2), text] for a, b, text in short([w for s in found for w in s.words])]
    for seg in lesson['segments']:
        if seg.get('audio'):
            fd, path = tempfile.mkstemp(suffix='.webm')
            with os.fdopen(fd, 'wb') as f:
                f.write(base64.b64decode(seg['audio'].split(',', 1)[1]))
            try:
                found, _ = model.transcribe(path, language='en', vad_filter=True, initial_prompt=HINT,
                                            condition_on_previous_text=False, word_timestamps=True)
                for a, b, text in short([w for s in found for w in s.words]):
                    if a < seg['dur']:  # (a piece may have been cut short)
                        out.append([round(at + a, 2), round(at + min(b, seg['dur']), 2), text])
            finally:
                os.remove(path)
        at += seg['dur']
    return out


def main():
    force = '--force' in sys.argv
    todo = [p for p in glob.glob(os.path.join(LESSONS, '*.json'))
            if not p.endswith('.cc.json') and (force or not os.path.exists(p[:-5] + '.cc.json'))]
    if not todo:
        print('Every video has captions.')
        return
    model = WhisperModel(glob.glob(MODELS)[0], device='cpu', compute_type='int8')
    for path in todo:
        with open(path, encoding='utf-8') as f:
            got = lines(model, json.load(f))
        with open(path[:-5] + '.cc.json', 'w', encoding='utf-8', newline='\n') as f:
            f.write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in got) + '\n]\n')
        print(os.path.basename(path), len(got), 'lines')


if __name__ == '__main__':
    main()
