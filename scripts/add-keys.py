"""Insert dictionary keys into both locales of src/lib/i18n.ts.

Usage: python3 scripts/add-keys.py keys.json
keys.json: {"prefix": "sc.", "keys": [["sc.eyebrow", "English", "عربي"], ...]}
Keys are appended at the end of the en block and the ar block.
"""
import json
import pathlib
import sys

data = json.loads(pathlib.Path(sys.argv[1]).read_text())
rows = data['keys']

p = pathlib.Path('src/lib/i18n.ts')
text = p.read_text()

en_end = text.index('} as const;')
ar_start = text.index('const ar: Record<Keys, string> = {')
ar_end = text.index('\n};', ar_start)

en_block = text[:en_end]
ar_block = text[ar_start:ar_end]

en_add = '\n'.join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(en, ensure_ascii=False)}," for k, en, ar in rows)
ar_add = '\n'.join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(ar, ensure_ascii=False)}," for k, en, ar in rows)

new = (
    en_block.rstrip('\n')
    + (',' if not en_block.rstrip('\n').rstrip().endswith(',') else '')
    + '\n  // ---------- ' + data.get('prefix', 'new') + ' ----------\n'
    + en_add
    + '\n'
    + text[en_end:ar_start]
    + ar_block.rstrip('\n')
    + (',' if not ar_block.rstrip('\n').rstrip().endswith(',') else '')
    + '\n'
    + ar_add
    + text[ar_end:]
)
p.write_text(new)
print(f'inserted {len(rows)} keys')
