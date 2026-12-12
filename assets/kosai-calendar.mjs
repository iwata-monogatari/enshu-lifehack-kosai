// Household collections only. Source: City of Kosai, FY2026, A/B PDFs, page 1.
// Dates are explicit. Never infer next year's collections by repeating weekdays.
const schedule = {
  '2026-12': {
    A: {可燃:[1,4,8,11,15,18,22,25,29],ペットボトル:[7,14,21,28],不燃:[9,23],'乾電池・スプレー缶':[2,16],びん:[3,17],飲料水缶:[10,24]},
    B: {可燃:[3,7,10,14,17,21,24,28],ペットボトル:[1,8,15,22,29],不燃:[2,16],'乾電池・スプレー缶':[9,23],びん:[11,25],飲料水缶:[4,18]}
  },
  '2027-01': {
    A: {可燃:[5,8,12,15,19,22,26,29],ペットボトル:[4,11,18,25],不燃:[13,27],'乾電池・スプレー缶':[6,20],びん:[7,21],飲料水缶:[14,28]},
    B: {可燃:[4,7,11,14,18,21,25,28],ペットボトル:[5,12,19,26],不燃:[6,20],'乾電池・スプレー缶':[13,27],びん:[15,29],飲料水缶:[8,22]}
  },
  '2027-02': {
    A: {可燃:[2,5,9,12,16,19,23,26],ペットボトル:[1,8,15,22],不燃:[10,24],'乾電池・スプレー缶':[3,17],びん:[4,18],飲料水缶:[11,25]},
    B: {可燃:[1,4,8,11,15,18,22,25],ペットボトル:[2,9,16,23],不燃:[3,17],'乾電池・スプレー缶':[10,24],びん:[12,26],飲料水缶:[5,19]}
  },
  '2027-03': {
    A: {可燃:[2,5,9,12,16,19,23,26,30],ペットボトル:[1,8,15,22,29],不燃:[10,24],'乾電池・スプレー缶':[3,17,31],びん:[4,18],飲料水缶:[11,25]},
    B: {可燃:[1,4,8,11,15,18,22,25,29],ペットボトル:[2,9,16,23,30],不燃:[3,17,31],'乾電池・スプレー缶':[10,24],びん:[12,26],飲料水缶:[5,19]}
  }
};

export function collection(district, date) {
  const days = schedule[date.slice(0,7)]?.[district];
  if (!days) return undefined;
  return Object.keys(days).find(item => days[item].includes(Number(date.slice(8)))) || '収集なし';
}

const DAY = 86400000;
export const japanDate = time => new Date(time + 9 * 3600000).toISOString().slice(0,10);
export function nextCollections(district, date, count = 5) {
  const result = [];
  const start = Date.parse(date);
  for (let i = 1; i <= 14 && result.length < count; i++) {
    const key = new Date(start + i * DAY).toISOString().slice(0,10);
    const item = collection(district,key);
    if (!item) break;
    if (item !== '収集なし') result.push({date:key,item});
  }
  return result;
}

function label(date) {
  const d = new Date(date);
  return (d.getUTCMonth()+1) + '月' + d.getUTCDate() + '日（' + '日月火水木金土'[d.getUTCDay()] + '）';
}

function init() {
  const get = id => document.getElementById(id);
  const key = 'kc-district-kosai';
  const select = get('kc-district');
  const result = get('kc-result');
  const open = get('kc-open');
  const clear = get('kc-clear');
  const list = get('kc-future');
  try {
    const saved = localStorage.getItem(key);
    if (saved && [...select.options].some(o => o.value === saved)) select.value = saved;
  } catch {}
  function renderArea(today) {
    const district = select.selectedOptions[0]?.dataset.area;
    clear.hidden = !district;
    result.hidden = !district;
    open.hidden = !district;
    if (!district) return;
    const item = collection(district,today);
    get('kc-area').textContent = district + '地区の収集予定';
    open.hidden = !item;
    get('kc-rows').hidden = !item;
    get('kc-unavailable').hidden = !!item;
    if (!item) return;
    open.href = get('kc-pdf-' + district).href;
    open.textContent = district + '地区の公式収集表を開く（PDF）';
    get('kc-date-now').textContent = '今日　' + label(today);
    get('kc-today-item').textContent = item;
    const [next, ...others] = nextCollections(district, today);
    get('kc-date-next').textContent = next ? '次回　' + label(next.date) : '次回';
    get('kc-next-item').textContent = next?.item || '次年度の市公式収集表でご確認ください';
    get('kc-more').hidden = !others.length;
    list.replaceChildren(...others.map(({date,item}) => {
      const li = document.createElement('li');
      li.textContent = label(date) + '　' + item;
      return li;
    }));
  }
  function render() {
    const now = Date.now();
    const today = japanDate(now);
    get('kc-today').textContent = '今日は' + today.slice(0,4) + '年' + label(today) + 'です。';
    renderArea(today);
    let visible = 0;
    for (const li of document.querySelectorAll('.kc-dl')) {
      const left = (Date.parse(li.dataset.date) - Date.parse(today)) / DAY;
      const expired = left < 0 || (li.dataset.cutoff && now >= Date.parse(li.dataset.cutoff));
      li.hidden = !!expired;
      li.classList.toggle('kc-next', !expired && visible === 0);
      if (!expired) {
        visible++;
        li.querySelector('.kc-left').textContent = left === 0 ? '本日が期限' : 'あと' + left + '日';
      }
    }
    get('kc-none').hidden = visible !== 0;
    for (const note of document.querySelectorAll('[data-kosai-until]')) {
      note.hidden = now >= Date.parse(note.dataset.kosaiUntil);
    }
  }
  function change() {
    try {
      if (select.value) localStorage.setItem(key,select.value);
      else localStorage.removeItem(key);
    } catch {}
    get('kc-more').open = false;
    renderArea(japanDate(Date.now()));
  }
  select.addEventListener('change',change);
  clear.addEventListener('click',() => { select.value = ''; change(); select.focus(); });
  get('kc-selection').hidden = false;
  render();
  window.addEventListener('pageshow',render);
  document.addEventListener('visibilitychange',render);
  setInterval(render, 15000);
}

if (typeof document !== 'undefined') init();
