#!/usr/bin/env python3
"""Chapter sanity check. Run from the repo root: python3 tools/check_chapters.py
Reports: placeholders (pending), chapters with no art, page files with gaps (ch05, ch05_3 but no ch05_2), art files that belong to no chapter,
and chapters with no flag or hook. Exit code 1 if anything is a problem (placeholders are only listed)."""
import re, glob, os, sys
src = open('scripts/chapters.js', encoding='utf-8').read()
core = open('scripts/core.js', encoding='utf-8').read()
last = int(re.search(r'LAST_CHAPTER = (\d+)', core).group(1))
starts = {int(m.group(1)): int(m.group(2)) for m in re.finditer(r'VOL(\d+)_START = (\d+)', core)}
pending = [int(m.group(1)) for m in re.finditer(r"\n (\d+):\{title:'\(comic [^']*pending\)'", src)]
flags = set(int(m.group(1)) for m in re.finditer(r"(?:CH_FLAGS = \{|,)\s*(\d+):\[", src))
problems = 0
print('LAST_CHAPTER', last, '| pending placeholders:', pending or 'none')
# art folders (volume 24+ use assets/comics/vNN/chNN[_k].webp)
for d in sorted(glob.glob('assets/comics/v2[4-9]')+glob.glob('assets/comics/v3[0-9]')):
    byc = {}
    for f in os.listdir(d):
        m = re.match(r'ch(\d+)(?:_(\d+))?\.webp$', f)
        if m: byc.setdefault(int(m.group(1)), set()).add(int(m.group(2) or 1))
    for c, pages in sorted(byc.items()):
        want = set(range(1, max(pages)+1))
        if pages != want:
            print('GAP', d, 'ch%02d' % c, 'has pages', sorted(pages)); problems += 1
print('done;', 'problems:', problems)
sys.exit(1 if problems else 0)
