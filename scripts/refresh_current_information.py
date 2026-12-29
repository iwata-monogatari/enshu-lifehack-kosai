"""本文の生成元を反映し、既存canonical・計測・回遊・共通部品を保持する。"""
import json,re
from pathlib import Path
from generate_pages import ROOT, load, load_content_map, render_page, esc, update_date, expiry_attr
from guide_photos import with_guide_photo
from generate_pages import KARTE_TOPICS, cv_block_html

def quick_html(updates):
    links = ''.join(
        f'<a href="{esc(i["pages"][0])}"{expiry_attr(i)}>{esc(i["quick"])}</a>'
        for i in updates['items'] if i.get('home') and i.get('quick'))
    return ('<aside class="current-quick" aria-label="お知らせ">'
            '<strong>お知らせ</strong>' + links +
            '<a class="all-updates" href="#current-information">一覧へ →</a></aside>')


def home_updates_html(updates):
    last = updates.get('updated_at', updates['checked_at'])
    cards = []
    for item in updates['items']:
        if not item.get('home') or item.get('quick_only'):
            continue
        day = item.get('checked_at', updates['checked_at'])
        source = item['sources'][0]
        cards.append(
            f'<article class="current-update"{expiry_attr(item)}>'
            f'<h3><a href="{esc(item["pages"][0])}">{esc(item["title"])}</a></h3>'
            f'<p>{esc(item["summary"])}</p><p class="mini">確認日 <time datetime="{esc(day)}">{update_date(day)}</time>'
            f'　<a href="{esc(source["url"])}" aria-label="{esc(source["label"])}">公式情報 ↗</a></p></article>')
    return (f'<section class="updates current-updates" id="current-information"><h2>暮らしのお知らせ・受付期限</h2>'
            f'<p>最終更新 <time datetime="{esc(last)}">{update_date(last)}</time>　'
            '<a href="/kurashi-calendar/#kc-dl">締切カレンダーを見る →</a></p>'
            f'<div class="current-updates-grid">{"".join(cards)}</div>'
            '<p><a class="btn" href="https://www.city.kosai.shizuoka.jp/">湖西市公式の新着情報を見る</a></p></section>')


def main():
    ledger,city=load(); content=load_content_map(); changed=[]
    boundary='<h2 class="sec">あわせて確認したい'
    for item in ledger:
        if item.get('render_mode') == 'manual':
            continue
        path=ROOT/item['href'].strip('/')/'index.html'
        old=path.read_text(encoding='utf-8')
        rendered,_=render_page(item,city,[i for i in ledger if i['category']==item['category']],content)
        rendered=with_guide_photo(item['href'],rendered)
        body=rendered[rendered.index('<main>'):rendered.index(boundary)]
        # Optional update blocks must not create an empty line in unaffected pages.
        body=body.replace('</section>\n\n','</section>\n')
        new=old[:old.index('<main>')]+body+old[old.index(boundary):]
        if item['href'].rstrip('/').split('/')[-1] in KARTE_TOPICS:
            new=re.sub(r'<div class="company-strip">.*?</div></div></div>',lambda _:cv_block_html(city,item['href']),new,count=1,flags=re.S)
        if new!=old:
            path.write_text(new,encoding='utf-8',newline='\n'); changed.append(item['href'])
    updates=json.loads((ROOT/'data/current-updates.json').read_text(encoding='utf-8'))
    section=home_updates_html(updates)
    home=ROOT/'index.html'; old=home.read_text(encoding='utf-8')
    new,n=re.subn(r'<section class="updates(?: current-updates)?"[^>]*>.*?</section>',lambda _:section,old,count=1,flags=re.S)
    assert n==1
    new,n=re.subn(r'<!-- CURRENT:QUICK:START -->.*?<!-- CURRENT:QUICK:END -->',
                  lambda _: '<!-- CURRENT:QUICK:START -->'+quick_html(updates)+'<!-- CURRENT:QUICK:END -->',
                  new,count=1,flags=re.S)
    assert n==1
    if new!=old:home.write_text(new,encoding='utf-8',newline='\n')
    print(json.dumps({'updated_pages':changed,'count':len(changed)},ensure_ascii=False))
if __name__=='__main__': main()
