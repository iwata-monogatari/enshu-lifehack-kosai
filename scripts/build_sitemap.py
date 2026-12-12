#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""topics_master.json + トップページ/利用規約からsitemap.xmlを生成する。
実行: python3 scripts/build_sitemap.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://kosai.enshu-lifehack.com'
PUBLISHABLE_STATUSES = ('ai-checked', 'machine-verified', 'human-verified', 'published')

def main():
    ledger = json.loads((ROOT / 'data/topics_master.json').read_text(encoding='utf-8'))
    published = [t for t in ledger if t.get('status') in PUBLISHABLE_STATUSES]
    auxiliary_path = ROOT / 'data/auxiliary-pages.json'
    auxiliary = json.loads(auxiliary_path.read_text(encoding='utf-8')) if auxiliary_path.exists() else []
    urls = ['/', '/terms/'] + sorted({t['href'] for t in published + auxiliary})
    # Keep previously reviewed modification dates. Do not use the build date for every page.
    import re
    out = ROOT / 'sitemap.xml'
    dates = dict(re.findall(r'<loc>([^<]+)</loc>\s*<lastmod>([\d-]+)</lastmod>', out.read_text(encoding='utf-8'))) if out.exists() else {}
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        stamp = dates.get(SITE+u)
        lastmod = f'<lastmod>{stamp}</lastmod>' if stamp else ''
        lines.append(f'<url><loc>{SITE}{u}</loc>{lastmod}</url>')
    lines.append('</urlset>')
    out = ROOT / 'sitemap.xml'
    out.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'生成完了: {out}（{len(urls)}件）')

if __name__ == '__main__':
    main()
