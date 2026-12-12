import { searchTopics } from '/assets/search-core.mjs?v=20261212';

const input = document.getElementById('site-search-input');
const results = document.getElementById('search-results');
let pending, sequence = 0;

function index() {
  if (!pending) {
    pending = fetch('/search-index.json?v=20261212').then(async response => {
      if (!response.ok) throw new Error('index unavailable');
      const items = await response.json();
      if (!Array.isArray(items)) throw new Error('invalid index');
      return items;
    }).catch(error => { pending = null; throw error; });
  }
  return pending;
}

function node(tag, value, cls) {
  const el = document.createElement(tag);
  if (value) el.textContent = value;
  if (cls) el.className = cls;
  return el;
}

function more(message) {
  const line = node('p', message + ' ', 'search-note');
  for (const [url, title] of [['/guides/', 'ガイド一覧'], ['/kosai-directory/', '施設・窓口'], ['/questions/', 'よくある質問']]) {
    const a = node('a', title);
    a.href = url;
    line.append(a);
  }
  results.replaceChildren(line);
}

async function runSearch(submitted = false) {
  const request = ++sequence;
  const q = input.value.trim().slice(0, 80);
  if (!q) {
    results.replaceChildren();
    if (submitted) input.focus();
    return;
  }
  try {
    if (!pending) results.replaceChildren(node('p', '候補を読み込んでいます…'));
    const items = await index();
    if (request !== sequence) return;
    const matches = searchTopics(items, q);
    if (!matches.length) {
      more('候補が見つかりません。短い言葉で探すか、一覧からお選びください。');
    } else {
      const heading = node('h2', '「' + q + '」の候補');
      const list = node('ul');
      for (const item of matches) {
        const li = node('li');
        const link = node('a', '', 'search-hit');
        link.href = item.href;
        if (item.href === '/kurashi-calendar/') {
          if (/当番|診療|薬局/.test(q)) link.hash = 'kc-med';
          else if (/期限|締切/.test(q)) link.hash = 'kc-dl';
          else if (/ごみ|ゴミ|収集|地区/.test(q)) link.hash = 'kc-gomi';
        }
        const icon = node('span', item.icon, 'result-ic');
        icon.setAttribute('aria-hidden','true');
        const label = node('span');
        label.append(node('strong',item.title),node('span',item.category));
        const arrow = node('span','›');
        arrow.setAttribute('aria-hidden','true');
        link.append(icon,label,arrow);
        li.append(link);
        list.append(li);
      }
      results.replaceChildren(heading,list);
    }
  } catch {
    if (request !== sequence) return;
    more('検索を読み込めませんでした。「探す」で再試行できます。');
  }
  if (submitted) {
    results.focus({preventScroll:true});
    results.scrollIntoView({block:'nearest'});
  }
}

if (input && results) {
  input.form.addEventListener('submit', event => { event.preventDefault(); runSearch(true); });
  input.addEventListener('input', event => { if (!event.isComposing) runSearch(); });
  input.addEventListener('compositionend', () => runSearch());
  results.addEventListener('keydown', event => {
    if (event.key === 'Escape') { input.value = ''; runSearch(); input.focus(); }
  });
  const initial = new URLSearchParams(location.search).get('q');
  if (initial) input.value = initial.slice(0,80);
  if (input.value) runSearch();
  window.addEventListener('pageshow', event => { if (event.persisted) runSearch(); });
}

function expire() {
  for (const element of document.querySelectorAll('[data-kosai-until]')) {
    if (Date.parse(element.dataset.kosaiUntil) <= Date.now()) element.remove();
  }
}
expire();
window.addEventListener('pageshow',expire);
document.addEventListener('visibilitychange',expire);
setInterval(expire, 30000);
