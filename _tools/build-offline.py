#!/usr/bin/env python3
"""Список файлів для офлайн-режиму (PWA): вписує в sw.js усі файли сайту з хешами вмісту.

Service worker (sw.js у корені) зберігає на пристрої учня кожен файл зі списку й перезавантажує лише ті,
чий хеш змінився. Тож після будь-якої зміни сайту (новий урок, правка ядра, фото) список треба оновити:

    python3 _tools/build-offline.py           # оновити список у sw.js
    python3 _tools/build-offline.py --check   # лише перевірити (код виходу 1, якщо список застарів)

У список потрапляє те, що публікує GitHub Pages: файли репозиторію (й нові, ще не закомічені), крім тек і файлів
на «_» чи «.» (Jekyll їх не публікує), .md (Jekyll перетворює їх на сторінки) і службових файлів.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SW = ROOT / 'sw.js'
SKIP_FILES = {'sw.js', 'CNAME', 'LICENSE', 'CLAUDE.md'}
SKIP_EXT = {'.md', '.py', '.zip'}   # .zip — архіви для практичних, які все одно потребують інтернету (Google Диск)


def site_files():
    out = subprocess.run(['git', '-c', 'core.quotepath=off', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'],
                         cwd=ROOT, capture_output=True, check=True).stdout.decode('utf-8')
    files = []
    for rel in sorted(set(filter(None, out.split('\0')))):
        parts = rel.split('/')
        if any(p.startswith(('_', '.')) for p in parts):
            continue
        if rel in SKIP_FILES or Path(rel).suffix.lower() in SKIP_EXT:
            continue
        if (ROOT / rel).is_file():
            files.append(rel)
    return files


def block():
    files = {rel: hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()[:12] for rel in site_files()}
    version = hashlib.sha256(json.dumps(files, sort_keys=True).encode()).hexdigest()[:12]
    lines = ',\n'.join(f'  {json.dumps(k, ensure_ascii=False)}: "{v}"' for k, v in files.items())
    size = sum((ROOT / rel).stat().st_size for rel in files)
    return f"const VERSION = '{version}';\nconst FILES = {{\n{lines}\n}};\n", len(files), size


def main():
    text = SW.read_text(encoding='utf-8')
    m = re.search(r'(// ─── BEGIN FILES[^\n]*\n)(.*?)(// ─── END FILES)', text, re.S)
    if not m:
        sys.exit('sw.js: не знайдено позначок BEGIN FILES / END FILES')
    new, count, size = block()
    if '--check' in sys.argv:
        if m.group(2) != new:
            print('⚠ Список офлайн-файлів у sw.js застарів — запусти python3 _tools/build-offline.py')
            return 1
        print(f'✓ Офлайн-список актуальний: {count} файлів, {size / 1048576:.1f} МБ')
        return 0
    if m.group(2) == new:
        print(f'Без змін: {count} файлів, {size / 1048576:.1f} МБ')
        return 0
    SW.write_text(text[:m.start(2)] + new + text[m.end(2):], encoding='utf-8')
    print(f'sw.js оновлено: {count} файлів, {size / 1048576:.1f} МБ')
    return 0


if __name__ == '__main__':
    sys.exit(main())
