{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  const { HOURS, SHOWS, FLOORS, floorOf, catOf } = JDT;
  let lang, X, D, V; // 언어, 문구, 데이터, 업장
  const T = (k, o) => X.t(k, o);

  /* ---------- 아이콘 ---------- */
  const I = {
    heart: '<path d="M12 20.5C5 15.5 3 12 3 8.8A4.8 4.8 0 0112 6.6 4.8 4.8 0 0121 8.8c0 3.2-2 6.7-9 11.7z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>', grip: '<path d="M5 8.5h14M5 15.5h14"/>', pen: '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>', arrow: '<path d="M5 12h13M12.5 6l6 6-6 6"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', floors: '<path d="M7 3h10v18H7zM7 9h10M7 15h10"/>',
    dine: '<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21v-8M17 13c-3-1-3-10 0-10z"/>', shop: '<path d="M5 8h14l1 13H4zM8.5 11V7a3.5 3.5 0 017 0v4"/>',
    casino: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8c-1 2-4 3-4 5a2 2 0 004 .6A2 2 0 0016 13c0-2-3-3-4-5zM12 13v3.5"/>',
    stay: '<path d="M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M3 21c2 0 2-1.5 4.5-1.5S10 21 12 21s2-1.5 4.5-1.5S19 21 21 21M8 13V6a2 2 0 014 0M16 13V6a2 2 0 014 0M8 10h8"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
    back: '<path d="M15 4l-8 8 8 8"/>', next: '<path d="M9 4l8 8-8 8"/>', close: '<path d="M5 5l14 14M19 5L5 19"/>',
    call: '<path d="M6 3h3l2 5-2.5 1.5a12 12 0 006 6L16 13l5 2v3a3 3 0 01-3 3C10 21 3 14 3 6a3 3 0 013-3z"/>', doc: '<path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/>',
    mail: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>', play: '<path d="M8 5l11 7-11 7z"/>', pin: '<path d="M12 21s7-6.5 7-12a7 7 0 00-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'
  };
  Object.assign(I, { menu: '<path d="M3 7h18M3 12h18M3 17h18"/>', gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.5S10 2 12 7c2-5 5-4 5-2.500S15 7 12 7z"/>'.replace('.500', '.5'),
    spark: '<path d="M12 3l2.200 6.300L20.500 12l-6.300 2.700L12 21l-2.200-6.300L3.500 12l6.300-2.700z"/>'.replace(/(\d\.\d)00/g, '$1'), bed: '<path d="M3 6v13M3 15h18v4M21 15v-3a3 3 0 00-3-3h-8v6M6.5 9.5h0"/>' });
  I.share = '<path d="M12 15V3.5M7.5 7.500L12 3l4.500 4.500M6 11H4.500v10h15V11H18"/>'.replace(/\.500/g, '.5');
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const pic = (k, alt = '', eager) => k ? `<img src="img/${k}.webp" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : '<span class="nopic"></span>';

  const BED = ic('bed');

  /* ---------- 제주 시각과 영업 상태 ---------- */
  let sim = null; // 홈에서 시간을 끌어 볼 때만 쓰는 가상의 {day, m}
  const kst = () => {
    if (sim) return sim; // ?at=18:30 으로 시각을 바꿔 미리볼 수 있음
    const n = new Date(Date.now() + 9 * 36e5), q = new URLSearchParams(location.search).get('at');
    let day = n.getUTCDay(), m = n.getUTCHours() * 60 + n.getUTCMinutes();
    if (q && /^\d{1,2}:\d{2}$/.test(q)) { const [h, i] = q.split(':'); m = h * 60 + +i; }
    return { day, m };
  };
  const hm = m => { const x = m % 1440; return String(x / 60 | 0).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  const endHm = m => m === 1440 ? '24:00' : hm(m);
  const on = (slot, day) => !slot.d || slot.d.includes(day);
  function status(id) {
    const H = HOURS[id]; if (!H) return null;
    if (H[0].all) return { open: true, all: true, left: 9999, wait: 0 };
    const { day, m } = kst(), y = (day + 6) % 7;
    for (const s of H) {
      if (on(s, day) && m >= s.s && m < s.e) return { open: true, end: s.e, left: s.e - m, wait: 0 };
      if (s.e > 1440 && on(s, y) && m < s.e - 1440) return { open: true, end: s.e, left: s.e - 1440 - m, wait: 0 };
    }
    let best = null;
    for (let k = 0; k < 8; k++) for (const s of H) if (on(s, (day + k) % 7)) { const w = k * 1440 + s.s - m; if (w > 0 && (!best || w < best.wait)) best = { open: false, wait: w, at: s.s, k, day: (day + k) % 7 }; }
    return best;
  }
  // 24시간 영업 / 영업 중 / 곧 마감(1시간 이내) / 곧 오픈(1시간 이내) / 영업 안 함
  const mode = s => !s ? '' : s.all ? 'h24' : s.open ? (s.left <= 60 ? 'soon' : 'on') : s.wait <= 60 ? 'next' : 'off';
  const MODES = { on: 'open', soon: 'soon', next: 'nextOpen', h24: 'h24op', off: 'shut' };
  const dayWord = s => s.open || s.k === 0 ? '' : s.k === 1 ? T('tomorrow') + ' ' : X.days[s.day] + (lang === 'ko' ? '요일 ' : lang === 'jp' ? '曜 ' : ' '); // 오늘이 아니면 내일, 요일
  function stat(id, brief) { // 상태 한 줄
    const s = status(id), k = mode(s); if (!s) return '';
    const t = k === 'h24' ? '' : s.open ? T('until', { t: endHm(s.end) }) : k === 'next' ? hm(s.at) : T(brief ? 'opensB' : 'opens', { t: dayWord(s) + hm(s.at) });
    return `<span class="st ${k}"><span class="sw">${T(MODES[k])}</span>${t ? ` <span class="sx">${t}</span>` : ''}</span>`;
  }
  const sortNow = ids => ids.map((id, i) => ({ id, i, s: status(id) })).sort((a, b) => (b.s?.open ? 1 : 0) - (a.s?.open ? 1 : 0) || (a.s?.open ? 0 : (a.s?.wait || 0) - (b.s?.wait || 0)) || a.i - b.i).map(x => x.id);
  const isOpen = id => !!status(id)?.open;
  const nextShow = s => {
    const { m } = kst(), h = m / 60 | 0, i = m % 60;
    if (h >= s.from && h <= s.to && i < 10) return { now: true, txt: T('showNow') };
    const n = h < s.from ? s.from : h + 1;
    return n > s.to ? { txt: T('showTmr', { t: String(s.from).padStart(2, '0') + ':00' }) } : { txt: T('showIn', { t: String(n).padStart(2, '0') + ':00', m: n * 60 - m }).split(n * 60 - m > 60 ? ' · ' : '\n')[0], h: n };
  };

  /* ---------- 배경: 드림타워 24시 영상의 프레임을 제주의 해 뜨고 지는 시각에 맞춰 보여줌 ---------- */
  const BG = (() => {
    const N = 80, FPS = 8, SEAM = 12, RING = N - 1 + SEAM, f = [], cv = $('#bg canvas'), cx = cv.getContext('2d'); let at = null, goal = 0, raf = 0, dpr = 1, K = .63;
    const sun = () => { // 제주(북위 33.49, 동경 126.49)의 오늘 일출·일몰(분)
      const n = new Date(Date.now() + 324e5), d = (n - Date.UTC(n.getUTCFullYear(), 0, 0)) / 864e5, R = Math.PI / 180;
      const dec = -23.44 * R * Math.cos(2 * Math.PI / 365 * (d + 10)), b = 2 * Math.PI * (d - 81) / 364, lat = 33.49 * R;
      const noon = 720 + 4 * (135 - 126.49) - (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b));
      const half = Math.acos((Math.sin(-.833 * R) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) / R * 4;
      return [noon - half, noon + half];
    };
    const frameAt = m => { // 시각(분) → 영상 속 위치
      const [r, s] = sun(), K = [[r - 130, 0], [r - 30, 1.3], [r + 10, 2.5], [r + 50, 3], [s - 90, 4.3], [s - 25, 5], [s + 5, 5.8], [s + 30, 6.6], [s + 60, 7.6], [s + 100, 8.5], [r + 1250, (N - 1) / FPS], [r + 1310, RING / FPS]]; // 하루는 고리: 마지막 한 시간은 한밤(79번)과 새벽(0번) 장면을 서서히 섞음
      if (m < K[0][0]) m += 1440;
      const i = K.findIndex((k, n) => n && m <= k[0]), [a, x] = K[i - 1], [b, y] = K[i]; return (x + (y - x) * (m - a) / (b - a)) * FPS % RING;
    };
    const gap = (a, b) => ((a - b) % RING + RING * 1.5) % RING - RING / 2; // 고리에서 가까운 쪽으로 잰 거리
    const load = i => f[i] ||= new Promise(ok => { const m = new Image(); m.onload = () => { f[i] = m; ok(); if (at !== null && Math.abs(gap(i, at)) < 8) paint(); }; m.onerror = ok; m.src = `bg/${String(i).padStart(2, '0')}.webp`; });
    const has = i => f[i] instanceof Image;
    const put = (m, alpha) => { const s = K * dpr, w = 720 * s, h = 1280 * s; cx.globalAlpha = alpha; cx.drawImage(m, (cv.width - w) / 2, cv.height - h, w, h); };
    function paint() {
      if (at > N - 1 && has(N - 1) && has(0)) { put(f[N - 1], 1); return put(f[0], (at - N + 1) / SEAM); }
      let a = Math.floor(at), b = a + 1; while (a >= 0 && !has(a)) a--; while (b < N && !has(b)) b++;
      if (a < 0 && b >= N) return; if (a < 0) return put(f[b], 1); if (b >= N) return put(f[a], 1);
      put(f[a], 1); const t = (at - a) / (b - a); if (t > .01) put(f[b], t);
    }
    const run = () => { const d = gap(goal, at); at = Math.abs(d) < .03 ? goal : (at + d * .16 + RING) % RING; paint(); raf = at === goal ? 0 : requestAnimationFrame(run); };
    const size = () => { const r = $('#bg').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); dpr = d; cv.width = r.width * d; cv.height = r.height * d;
      K = Math.max(r.width / 720, r.height / 1280, Math.min(.62, .62 * r.width / 375)); /* 낮은 화면에서도 저층이 시간 막대 위로 보이게 */ if (at !== null) paint(); document.documentElement.style.setProperty('--k', K); };
    addEventListener('resize', size); size();
    async function rest() { // 지금 장면을 먼저 받고, 나머지는 성기게부터 채움
      const lite = navigator.connection?.saveData; await load(N - 1); for (const n of lite ? [8] : [8, 4, 2, 1]) for (let i = 0; i < N; i += n * 4) await Promise.all([0, 1, 2, 3].map(k => i + k * n < N && load(i + k * n)));
    }
    return { to(m) {
      goal = frameAt(m); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (at === null) { at = goal; Promise.all([load(Math.min(N - 1, Math.floor(at))), load(at > N - 1 ? 0 : Math.ceil(at))]).then(() => { paint(); $('#bg').classList.add('ok'); setTimeout(rest, 300); }); }
      else if (calm) { at = goal; paint(); } else if (!raf) raf = requestAnimationFrame(run);
    } };
  })();
  const bgNow = () => BG.to(H0.v === null ? kst().m : H0.v % 1440);

  /* ---------- 공통 조각 ---------- */
  const fl = f => f === 'R' ? T('rooms') : lang === 'en' ? 'L' + f : f + T('floor').replace('楼层', '楼').replace('樓層', '樓');
  const price = id => { const p = (V[id].m || []).map(x => +(x.c.replace(/\(.*?\)/g, '').match(/[\d,]{4,}/) || [''])[0].replace(/,/g, '')).filter(Boolean); return p.length ? Math.min(...p).toLocaleString('en-US') : ''; };
  const row = id => `<li><a class="row" href="#/v/${id}">${pic(V[id].i)}<span class="rt"><b>${esc(V[id].n)}</b><i>${esc(V[id].d === 'Modern Korean Casino' ? '' : V[id].d)}</i>${stat(id)}</span><span class="fn" aria-label="${esc(fl(floorOf[id]))}">${floorOf[id] === 'R' ? '' : floorOf[id]}<small>F</small></span></a></li>`;
  const rows = ids => `<ul class="rows">${ids.map(row).join('')}</ul>`;
  const chips = (list, cur, attr) => `<div class="chips" role="group">${list.map(([k, n, c]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === cur}">${esc(n)}${c != null ? ` <span>${c}</span>` : ''}</button>`).join('')}</div>`;
  const tel = n => (/^0/.test(n) ? 'tel:+82' + n.slice(1) : 'tel:' + n).replace(/-/g, '');
  const mapBox = (f, active) => {
    const m = JDT.MAP[f]; if (!m) return '';
    return `<div class="map" style="aspect-ratio:${m.ratio}"><img src="img/map${f}-${lang === 'ko' ? 'ko' : 'en'}.webp" alt="${esc(fl(f))}">${Object.entries(m.pins).map(([id, [x, y]]) => `<a href="#/v/${id}" class="${id === active ? 'me' : ''}" style="left:${x}%;top:${y}%" aria-label="${esc(V[id].n)}">${id === active ? ic('pin') : ''}</a>`).join('')}</div>`;
  };

  /* ---------- 홈: 문장(누구와, 무엇을) + 하루 막대(언제) + 엘리베이터(몇 층) ---------- */
  const H0 = { who: 'duo', want: null, v: null, floor: null, id: null }; // v: 끌어 놓은 시각(분, 06:00=360 ~ 다음 날 05:50=1790), null이면 지금
  const nowV = () => { const { m } = kst(); return m < 360 ? m + 1440 : m; };
  const atHome = fn => { // 끌어 놓은 시각 기준으로 영업 상태를 계산
    if (H0.v === null) return fn();
    const { day, m } = kst(), base = m < 360 ? (day + 6) % 7 : day;
    sim = { day: (base + (H0.v >= 1440 ? 1 : 0)) % 7, m: H0.v % 1440 };
    try { return fn(); } finally { sim = null; }
  };
  const picks = () => { // 문장에 맞는 업장: 곧 닫지 않는 곳, 연 곳, 먼저 여는 곳 순서
    const P = JDT.PICK[H0.want], l = P[H0.who] || P.all, { m } = kst(), fit = id => H0.who !== 'kids' || !JDT.BAR.includes(id), good = id => status(id)?.left > 60;
    const am = H0.want === 'eat' && m >= 300 && m < 660 ? [...JDT.MORNING.filter(fit), ...l] : l, u = [...new Set(am)];
    // 고른 조건의 가게가 모두 닫았거나 곧 닫으면, 같은 목적의 다른 곳 중 아직 여는 곳을 더함. 99밸리는 카지노 층 식당이라 한국어 화면과 아이와 함께일 때는 뺌
    if (!u.some(good)) u.push(...new Set([...Object.values(P).flat(), ...(H0.want === 'eat' && lang !== 'ko' && H0.who !== 'kids' ? ['99Valley'] : [])].filter(id => good(id) && fit(id) && !u.includes(id))));
    const rank = id => { const s = status(id); if (H0.want === 'drink' && id === 'Pocha' && m < 1020 && (m >= 300 || !s.open)) return 11020 - m; /* 포차 아침 영업은 식사용 */ return !s ? 9e6 : !s.open ? 1e4 + s.wait : s.left <= 60 ? 1e3 : 0; };
    return u.map((id, i) => [id, rank(id) + i]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
  };
  const floorSpots = f => { // 층에서 고를 수 있는 곳. 쇼핑은 하나로 묶음
    if (f === 'R') return [{ id: 'Standard', name: T('rooms'), href: '#/floor/R' }];
    const F = FLOORS.find(x => x.f === f), shops = F.v.filter(id => catOf[id] === 'shop'), mine = shops.includes(H0.id) ? H0.id : f === '4' ? 'mencasual' : 'womentrendy';
    return [...(f === '2' ? [{ id: 'TableGames', name: T('casino'), href: '#/casino' }] : []), ...sortNow(F.v.filter(id => HOURS[id] && catOf[id] !== 'shop')).map(id => ({ id, name: X.short(id), href: '#/v/' + id })),
      ...(shops.length ? [{ id: mine, name: T('han'), href: '#/floor/' + f }] : [])];
  };
  /* 누른 자리의 라운드 박스가 그대로 커지며 목록이 되는 펼침 상자 */
  const spread = (x, open) => {
    const l = $('.xl', x), h = x.parentNode; x.classList.toggle('on', open); l.inert = !open; $('.xh', x).setAttribute('aria-expanded', open);
    if (!open) { x.style.width = x.style.height = x.style.marginLeft = ''; return; }
    const w = Math.max(h.offsetWidth, l.offsetWidth), box = $('#app').getBoundingClientRect(), over = h.getBoundingClientRect().left + w - box.right + 12;
    x.style.width = w + 'px'; x.style.height = h.offsetHeight + l.offsetHeight + 'px'; if (h.matches('.word') && over > 0) x.style.marginLeft = -over + 'px';
  };
  const fold = () => { const x = $('.ex.on'); if (x) spread(x, false); return !!x; };
  const word = (k, opts) => { const n = esc(T(k + '_' + H0[k])); return `<span class="word"><span class="ws" aria-hidden="true">${n}<i></i></span><span class="ex"><button type="button" class="xh" data-word="${k}" aria-expanded="false" aria-label="${T('ask_' + k)} ${n}">${n}<i></i></button><span class="xl" role="group" aria-label="${T('ask_' + k)}" inert>${opts.filter(o => o !== H0[k]).map(o => `<button type="button" data-opt="${k}:${o}">${esc(T(k + '_' + o))}</button>`).join('')}</span></span></span>`; };
  function choose(k, v) { // 고른 말로 바뀌면서 펼친 상자가 그 말의 크기로 줄어듦
    const x = $(`[data-word=${k}]`).parentNode, { width, height } = x.getBoundingClientRect(); H0[k] = v; ride();
    const y = $(`[data-word=${k}]`).parentNode; y.style.transition = 'none'; y.style.width = width + 'px'; y.style.height = height + 'px'; y.classList.add('on'); void y.offsetWidth; y.style.transition = ''; spread(y, false); $('.xh', y).focus({ preventScroll: true });
  }
  /* 시간 다이얼: 24시간을 120도 반원에 펼침(06시 -60도, 한 시간에 5도). 바늘을 돌리거나 눈금을 누르면 시각이 바뀌고, 가운데를 누르면 지금으로 */
  const DIAL = `<svg class="tk" viewBox="-180 -180 360 360" aria-hidden="true">${Array.from({ length: 49 }, (_, i) => `<path class="${i % 12 ? i % 2 ? 'hf' : '' : 'q'}" d="M0-142V${i % 12 ? i % 2 ? -136 : -133 : -130}" transform="rotate(${i * 2.5 - 60})"/>`).join('')}<g>${['06', '12', '18', '24', '06'].map((t, i) => `<text y="-157" transform="rotate(${i * 30 - 60})">${t}</text>`).join('')}</g></svg>`;
  const timeBar = () => `<div class="tdial"><input type="range" id="day" min="360" max="1790" step="10" aria-label="${T('drag')}"><i class="tring"></i><i class="tband"></i>${DIAL}<i class="tplate"></i>
        <svg class="nd" viewBox="-180 -180 360 360" aria-hidden="true"><g><path class="a" d="M-3.4-92L-5-147.5Q-5-149-3.5-149H0V-92z"/><path class="b" d="M3.4-92L5-147.5Q5-149 3.5-149H0V-92z"/><path class="c" d="M-3.8-148.4H3.8"/></g></svg><button type="button" class="nowb" data-now><span></span></button></div>`;
  const miniClock = () => `<button type="button" class="tpill" data-clock aria-label="${T('drag')}">${ic('clock')}<span></span></button>`; // 목록을 넘기는 동안 시계 대신 보이는 작은 버튼
  const setClock = () => { // 바늘과 가운데 버튼을 고른 시각에 맞춤
    const c = $('.tdial'); if (!c) return; const v = H0.v ?? nowV(), b = $('.nowb', c), t = T(H0.v === null ? 'now' : 'toNow');
    b.classList.toggle('away', H0.v !== null); c.style.setProperty('--a', Math.min(1, (v - 360) / 1440) * 120 - 60 + 'deg'); if ($('span', b).textContent !== t) $('span', b).textContent = t;
  };
  const windClock = () => { const c = $('.tdial'); if (!c) return; c.classList.add('wind'); void c.offsetWidth; setTimeout(() => c.classList.remove('wind'), 700); };
  function wireClock() {
    const c = $('.tdial'), day = $('#day'); let g = null, eat = false;
    const ang = e => { const o = c.getBoundingClientRect(); return Math.atan2(e.clientX - o.left, o.top - e.clientY) * 180 / Math.PI; }, cur = () => ((H0.v ?? nowV()) - 360) / 12 - 60;
    const turn = a => { const v = Math.round((Math.max(-60, Math.min(60, a)) + 60) * 1.2) * 10 + 360, n = String(Math.min(1790, v)); if (H0.v !== null && day.value === n) return; day.value = n; day.dispatchEvent(new Event('input')); };
    c.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button) return; eat = false; const a = ang(e), hub = !!e.target.closest('.nowb'), near = Math.abs(a - cur()) < 7;
      g = { x: e.clientX, y: e.clientY, off: hub || near ? cur() - a : 0, moved: false }; if (!hub && !near) { windClock(); turn(a); }
    });
    c.addEventListener('pointermove', e => {
      if (!g) return; if (!g.moved) { if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return; g.moved = eat = true; c.classList.remove('wind'); c.classList.add('turn'); try { c.setPointerCapture(e.pointerId); } catch { } }
      turn(ang(e) + g.off);
    });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { g = null; c.classList.remove('turn'); });
    c.addEventListener('pointerleave', () => { if (g && !g.moved) g = null; });
    c.addEventListener('click', e => { if (eat && e.detail) { eat = false; e.stopPropagation(); } }, true); // 가운데에서 끌기 시작했을 때 '지금'이 눌리지 않게
  }
  function home() {
    if (!H0.want) { const { m } = kst(); H0.want = m >= 1260 || m < 300 ? 'drink' : 'eat'; }
    return `<section class="scene" id="scene"><h1 class="say"></h1><div class="spot" aria-live="polite"></div>
      <div class="glass"><button type="button" data-sheet="events">${ic('gift')}<span>${T('evt')}</span></button><button type="button" data-sheet="also">${ic('spark')}<span>${T('rec')}</span></button></div>
      <svg class="beam" aria-hidden="true"><path/></svg><div class="grab" aria-hidden="true"></div>
      <div class="dial" role="group" aria-label="${T('floors')}"><i class="th" aria-hidden="true"></i>${FLOORS.map(F => `<button type="button" data-dial="${F.f}" aria-label="${esc(fl(F.f))}">${F.f === 'R' ? BED : F.f}</button>`).join('')}</div>
      ${timeBar()}</section>`;
  }
  const evSheet = () => showOv(`<div class="pad"><h2>${T('evt')}</h2><ul class="plates evs">${D.events.map((e, i) => `<li><a href="#/event/${i}">${pic(e.i[0])}<span class="pt"><b>${esc(e.t)}</b></span></a></li>`).join('')}</ul></div>`);
  const alsoSheet = () => showOv(`<div class="pad"><h2>${T('also')}</h2><p class="note">${esc($('.say')?.dataset.txt || '')}</p>${atHome(() => rows(picks().filter(x => x !== H0.id).slice(0, 5)))}</div>`);
  function ride(id) { // 고른 업장으로 엘리베이터 이동. id가 없으면 문장에 맞춰 추천
    H0.id = id || atHome(picks)[0]; H0.floor = floorOf[H0.id]; draw();
  }
  const FY = { 38: .632, R: .7, 8: .768, 6: .785, 4: .802, 3: .819, 2: .836, 1: .852 }; // 배경 사진 속 층 높이(위에서부터의 비율)
  /* 층 막대와 타워의 빛줄기는 한 몸: 위치 t(0=맨 위층, 소수 가능) 하나로 손잡이와 빛줄기를 함께 그림 */
  let rail = null;
  function makeRail(box) {
    const dial = $('.dial', box), th = $('.th', dial), path = $('.beam path', box), hit = $('.grab', box), last = FLOORS.length - 1;
    let t = null, goal = 0, raf = 0, held = null, G;
    const mix = (list, x) => { const i = Math.min(last - 1, Math.floor(x)); return list[i] + (list[i + 1] - list[i]) * (x - i); };
    const inv = (list, y) => { if (y <= list[0]) return 0; for (let i = 0; i < last; i++) if (y <= list[i + 1]) return i + (y - list[i]) / (list[i + 1] - list[i]); return last; };
    const size = () => {
      const s = box.getBoundingClientRect(), d = dial.getBoundingClientRect(), k = parseFloat(document.documentElement.style.getPropertyValue('--k')), low = $('.tring', box).getBoundingClientRect().top - s.top - 22;
      G = { top: s.top, dt: d.top - s.top, l: s.width / 2 - 124 * k, r: s.width / 2 + 135 * k, x: d.left - s.left + 5,
        rail: $$('[data-dial]', dial).map(b => { const q = b.getBoundingClientRect(); return q.top + q.height / 2 - s.top; }), tower: FLOORS.map((F, i) => Math.min(s.height - (1 - FY[F.f]) * 1280 * k, low - (last - i) * 4)) };
      if (t !== null) paint();
    };
    const paint = () => {
      const y = mix(G.tower, t), z = mix(G.rail, t), m = (G.x - G.r) * .55;
      path.setAttribute('d', `M${G.l} ${y}H${G.r}C${G.r + m} ${y} ${G.x - m} ${z} ${G.x} ${z}`);
      th.style.transform = `translateY(${z - G.dt}px)`; hit.style.cssText = `left:${G.l}px;width:${G.x - G.l}px;top:${y - 24}px`;
    };
    const run = () => { t = Math.abs(goal - t) < .01 ? goal : t + (goal - t) * .2; paint(); raf = t === goal ? 0 : requestAnimationFrame(run); };
    const go = i => { goal = i; if (held) return; if (t === null || matchMedia('(prefers-reduced-motion:reduce)').matches) { t = i; paint(); } else if (!raf) raf = requestAnimationFrame(run); };
    const drag = (el, list) => { // 층 막대를 끌든 빛줄기를 끌든 같은 t를 움직임
      el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; const y = e.clientY - G.top; held = { y, off: el === hit ? mix(list(), t) - y : 0, moved: false }; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', e => {
        if (!held) return; const y = e.clientY - G.top; if (!held.moved && Math.abs(y - held.y) < 4) return;
        held.moved = true; box.classList.add('drag'); cancelAnimationFrame(raf); raf = 0; t = inv(list(), y + held.off); paint(); toFloor(FLOORS[Math.round(t)].f);
      });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, () => {
        if (!held) return; const h = held; held = null; box.classList.remove('drag');
        if (n === 'pointerup' && !h.moved && el === dial) toFloor(FLOORS[Math.round(inv(list(), h.y))].f); go(FLOORS.findIndex(F => F.f === H0.floor));
      });
    };
    drag(dial, () => G.rail); drag(hit, () => G.tower); size(); return { go, size };
  }
  addEventListener('resize', () => { if ($('#scene')) rail?.size(); });
  function toFloor(f) { // 층을 고르면 그 층에서 문장에 맞는 곳, 없으면 지금 연 곳
    if (f === H0.floor) return;
    const spots = atHome(() => { const s = floorSpots(f), b = picks(); return s.find(x => b.includes(x.id) && isOpen(x.id)) || s[0]; });
    H0.floor = f; H0.id = spots.id; draw();
  }
  function draw() {
    const box = $('#scene'); if (!box) return;
    atHome(() => {
      const { m } = kst(), id = H0.id, order = FLOORS.findIndex(x => x.f === H0.floor), from = +(box.dataset.o ?? order);
      const when = H0.v === null ? T('when_now') : T('when_at', { t: hm(m) });
      if (box.dataset.say !== [when, H0.who, H0.want].join()) {
        box.dataset.say = [when, H0.who, H0.want].join();
        const w = $('.say', box), focus = document.activeElement?.dataset?.word;
        w.innerHTML = T('sentence').replace('[when]', H0.v === null ? `<span class="when">${esc(when)}</span>` : esc(T('when_at', { t: '#' })).replace('#', `<span class="when">${hm(m)}</span>`)).replace('[who]', word('who', JDT.WHO)).replace('[want]', word('want', Object.keys(JDT.PICK))).replace(/\|/g, '<br>');
        w.dataset.txt = T('sentence').replace('[when]', when).replace('[who]', T('who_' + H0.who)).replace('[want]', T('want_' + H0.want)).replace('|', ' ');
        w.setAttribute('aria-label', w.dataset.txt); if (focus) $(`[data-word=${focus}]`, w)?.focus();
      }
      const spot = $('.spot', box); if (from !== order) { spot.classList.remove('rise', 'sink'); void spot.offsetWidth; spot.classList.add(order < from ? 'rise' : 'sink'); } box.dataset.o = order;
      rail?.go(order); bgNow();
      $$('[data-dial]', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.dial === H0.floor));
      const spots = floorSpots(H0.floor), me = spots.find(x => x.id === id) || spots[0], isShop = catOf[id] === 'shop', s = status(id), sc = $('.spot .pls', box)?.scrollLeft;
      const line = id === 'TableGames' ? T('casinoNote') : id === 'Standard' ? T('roomsC') : isShop ? V[id].d : X.best(id);
      const h = JDT.PICK[H0.want][H0.who] || JDT.PICK[H0.want].all;
      $('.spot', box).innerHTML = `<a class="go" href="${me.href}"><b>${esc(isShop && !h.includes(id) ? T('han') : id === 'TableGames' ? T('casino') : id === 'Standard' ? T('rooms') : V[id].n)}<i class="ar">${ic('arrow')}</i></b>${stat(id)}<span class="ln">${esc(line)}</span></a>
        <div class="pls">${spots.length > 1 ? spots.map(x => `<button type="button" class="pl ${mode(status(x.id))}${isOpen(x.id) ? ' lit' : ''}" data-spot="${x.id}" aria-pressed="${x === me}">${esc(x.name)}</button>`).join('') : ''}</div>`;
      const pls = $('.spot .pls', box), cur1 = $('[aria-pressed=true]', pls); if (cur1) { pls.scrollLeft = sc || 0; const a = cur1.offsetLeft, z = a + cur1.offsetWidth; if (a < pls.scrollLeft + 16 || z > pls.scrollLeft + pls.clientWidth - 16) pls.scrollLeft = a - 20; }
      
      if (H0.v === null) $('#day').value = nowV(); $('#day').setAttribute('aria-valuetext', hm(m)); setClock();
    });
  }
  const step = d => { const F = FLOORS[FLOORS.findIndex(x => x.f === H0.floor) + d]; if (F) toFloor(F.f); };
  function wireHome() {
    const box = $('#scene'); rail = makeRail(box); if (H0.id) draw(); else ride();
    $('#day').value = H0.v ?? nowV();
    wireClock(); $('#day').addEventListener('input', e => { H0.v = +e.target.value; ride(); });
    // 화면을 쓸어 올리고 내리면 한 층씩 이동
    let y = null, x = 0;
    box.addEventListener('touchstart', e => { const t = e.touches[0]; y = e.touches.length === 1 && !e.target.closest('.word,.dial,.grab,.tdial') ? t.clientY : null; x = t.clientX; }, { passive: true });
    box.addEventListener('touchend', e => { if (y === null) return; const t = e.changedTouches[0], dy = t.clientY - y; y = null; if (Math.abs(dy) < 45 || Math.abs(dy) < Math.abs(t.clientX - x)) return; if (e.cancelable) e.preventDefault(); step(dy < 0 ? 1 : -1); });
  }
  /* ---------- 층별: 모든 층을 한 줄로 잇고, 왼쪽 층 버튼으로 오르내림 ---------- */
  const unfold = new Set(); // 펼쳐 둔 묶음(쇼핑, 카지노, 객실). 상세를 보고 돌아와도 그대로
  const vcard = (id, quiet) => `<a class="vc" href="#/v/${id}"${HOURS[id] && !quiet ? ` data-s="${id}"` : ''}>${pic(V[id].i)}<span class="vt"><b>${esc(V[id].n)}</b>${quiet ? '' : '<span class="vs"></span>'}<i>${esc(V[id].d === 'Modern Korean Casino' ? '' : V[id].d)}</i></span></a>`;
  const vfold = (key, name, sub, id, html) => `<details class="vd" data-fold="${key}"${unfold.has(key) ? ' open' : ''}><summary class="vc"${id ? ` data-s="${id}"` : ''}><span class="vt"><b>${esc(name)}</b><span class="vs"></span>${sub ? `<i>${esc(sub)}</i>` : ''}</span>${ic('next')}</summary><div class="vl">${html}</div></details>`;
  function levels(f) {
    if (FLOORS.some(x => x.f === f)) for (const k of ['shop', 'casino', 'rooms']) unfold.add(f + k);
    const stop = F => {
      const by = c => F.v.filter(id => catOf[id] === c), shops = by('shop'), cas = by('casino');
      const list = F.f === 'R' ? vfold('Rrooms', T('rooms'), T('m_rooms'), '', roomList())
        : [...by('dine'), ...by('stay')].map(id => vcard(id)).join('') + (cas.length ? vfold(F.f + 'casino', T('casino'), T('m_casino'), '', cas.map(id => vcard(id, true)).join('')) : '')
          + (shops.length ? vfold(F.f + 'shop', T('han'), '', shops[0], shops.map(id => vcard(id, true)).join('')) : '');
      return `<section class="stop" data-stop="${F.f}"><header class="fh"><span class="huge" aria-hidden="true">${F.f === 'R' ? BED : F.f}</span><h2>${X.floor(F.f)}</h2></header>${JDT.MAP[F.f] ? `${mapBox(F.f)}<p class="note">${T('tapMap')}</p>` : ''}<div class="vl">${list}</div></section>`;
    };
    return `<section class="levels"><p class="legend">${Object.keys(MODES).map(k => `<span class="st ${k}"><span class="sw">${T(MODES[k])}</span></span>`).join('')}</p>
      <div class="lift"><div class="panel" role="group" aria-label="${T('floors')}">${FLOORS.map(F => `<button type="button" data-go="${F.f}" aria-label="${esc(fl(F.f) + ' ' + X.floor(F.f))}">${F.f === 'R' ? BED : F.f}</button>`).join('')}</div><div class="stops">${FLOORS.map(stop).join('')}</div></div>${timeBar()}${miniClock()}</section>`;
  }
  const drawLevels = () => { // 시간 바를 움직이면 모든 층의 영업 상태와 배경이 함께 바뀜
    atHome(() => $$('.levels [data-s]').forEach(e => { const id = e.dataset.s; e.className = `vc ${mode(status(id))}${isOpen(id) ? ' lit' : ''}`; $('.vs', e).innerHTML = stat(id, true); }));
    atHome(() => $$('.sv li').forEach(e => { const id = e.dataset.id, lit = isOpen(id); e.classList.toggle('lit', lit); e.classList.toggle('soon', lit && mode(status(id)) === 'soon'); $('.vs', e).innerHTML = hoursNow(id); }));
    if (!$('#day')) return bgNow(); // 저장한 곳이 비어 있으면 시계가 없음
    $('#fw').textContent = H0.v === null ? T('when_now') : hm(H0.v);
    if (H0.v === null) $('#day').value = nowV(); $('#day').setAttribute('aria-valuetext', hm(+$('#day').value)); setClock(); bgNow();
    $('.tpill').classList.toggle('away', H0.v !== null); $('.tpill span').textContent = H0.v === null ? `${T('now')} ${hm(kst().m)}` : hm(H0.v);
  };
  const stopY = f => { const s = $(`[data-stop="${f}"]`); return s ? s.getBoundingClientRect().top + scrollY - 56 : 0; };
  const spy = () => { // 지금 보고 있는 층을 왼쪽 버튼에 표시
    if (!$('.levels')) return; const all = $$('[data-stop]'), at = all.filter(s => s.getBoundingClientRect().top < 140).pop() || all[0];
    $$('[data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === at.dataset.stop));
  };
  addEventListener('scroll', spy, { passive: true });
  /* 목록을 넘기면 시계를 접어 화면을 넓게 쓰고, 맨 위로 오거나 작은 버튼을 누르면 다시 폄 */
  let clockY = 0;
  const foldClock = () => {
    const l = $('.levels'); if (!l || !$('.tpill', l)) return;
    if (scrollY < 24) { clockY = 0; l.classList.remove('mini'); } else if (Math.abs(scrollY - clockY) > 24 && !$('#day:focus-visible,.nowb:focus-visible', l)) l.classList.add('mini');
  };
  const openClock = byKey => { clockY = scrollY; $('.levels').classList.remove('mini'); if (byKey) $('#day').focus({ preventScroll: true }); };
  addEventListener('scroll', foldClock, { passive: true });
  const wireLevels = () => {
    if (!$('#day')) return drawLevels();
    wireClock(); $('#day').value = H0.v ?? nowV(); $('#day').addEventListener('input', e => { H0.v = +e.target.value; H0.id = null; drawLevels(); });
    $$('[data-fold]').forEach(d => d.addEventListener('toggle', () => { unfold[d.open ? 'add' : 'delete'](d.dataset.fold); spy(); })); drawLevels();
  };

  /* ---------- 다이닝 ---------- */
  let dineF = 'all';
  const DF = { all: () => true, now: isOpen, am: id => JDT.MORNING.includes(id), late: id => JDT.LATE.includes(id) };
  for (const [k, l] of Object.entries(JDT.DINE)) DF[k] = id => l.includes(id);
  const dineAll = Object.values(JDT.DINE).flat();
  function dine() {
    const c = k => dineAll.filter(DF[k]).length;
    return `<header class="ch dine"><h1>${T('dine')}</h1><p>${esc(D.meta.dine[1])}</p></header>
      <div class="stick">${chips([['all', T('all'), c('all')], ['now', T('openNow'), c('now')], ['am', T('morning'), c('am')], ['kr', T('kr'), c('kr')], ['cn', T('cn'), c('cn')], ['wj', T('wj'), c('wj')], ['cb', T('cb'), c('cb')], ['late', T('late'), c('late')]], dineF, 'dine')}</div><div class="pad" id="dineList">${dineList()}</div>`;
  }
  const dineList = () => { const l = sortNow(dineAll.filter(DF[dineF])); return l.length ? `<ul class="plates">${l.map(id => `<li><a href="#/v/${id}">${pic(wide(id))}<span class="pt"><b>${esc(V[id].n)}</b><i>${esc(X.best(id))}</i><span class="meta">${stat(id)}<span>${fl(floorOf[id])}</span>${price(id) ? `<span>${T('from', { p: price(id) })}</span>` : ''}</span></span></a></li>`).join('')}</ul>` : `<p class="note">${T('noOpen')}</p>${rows(sortNow(dineAll).slice(0, 3))}`; };

  /* ---------- 쇼핑 ---------- */
  let shopMap = '3';
  const brandIx = () => Object.values(JDT.SHOP).flat().flatMap(id => V[id].s.map((b, i) => ({ id, i, b })));
  function shop() {
    return `<header class="ch shop"><h1>${T('shop')}</h1><p>${esc(D.meta.shop[1])}</p><p class="hrs">${T('shopHours')}</p>
      <button type="button" class="find" data-search="brand">${ic('search')}${T('findBrand')}</button></header>
      <section class="pad">${chips([['3', fl('3')], ['4', fl('4')]], shopMap, 'map')}<div id="shopMap">${mapBox(shopMap)}</div><p class="note">${T('tapMap')}</p></section>
      ${Object.entries(JDT.SHOP).map(([g, l]) => `<section class="pad"><h2>${T(g)}</h2><ul class="tiles">${l.map(id => `<li><a href="#/v/${id}">${pic(V[id].i)}<b>${esc(V[id].n)}</b><small>${fl(floorOf[id])} · ${T('brands', { n: V[id].s.length })}</small></a></li>`).join('')}</ul></section>`).join('')}`;
  }

  /* ---------- 카지노 ---------- */
  const casino = () => `<header class="ch casino"><h1>${T('casino')}</h1><p>${esc(D.meta.casino[1])}</p><p class="pass">${T('casinoNote')}</p></header>
    <section class="pad"><ul class="zones">${JDT.CASINO.map(id => `<li><a href="#/v/${id}">${pic(V[id].i)}<b>${esc(V[id].n)}</b><small>${esc(V[id].m.slice(0, 4).map(x => x.t).join(' · '))}</small></a></li>`).join('')}</ul>
    <h2>${T('casinoEat')}</h2>${rows(['99Valley'])}</section>`;

  /* ---------- 시설·객실 ---------- */
  let stayTab = 'amen';
  const roomSpec = r => `${r.view.map(x => T(x)).join('/')} · ${r.bed.map(x => T(x)).join('/')}`;
  const roomList = () => `<p class="note">${T('roomsC')}</p><ul class="rooms">${JDT.ROOMS.map(r => `<li><a href="#/v/${r.id}">${pic(shot([r.id, r.pic]))}<span><b>${esc(V[r.id].n.replace(/^\d+\s*(m²|㎡)\s*/, ''))}</b><small>${r.m2}m² · ${roomSpec(r)}</small></span></a></li>`).join('')}</ul>
    <h3>${T('allRooms')}</h3>${stories(D.rooms, 'rooms')}`;
  const stay = () => `<header class="ch stay"><h1>${T(stayTab === 'amen' ? 'fac' : 'rooms')}</h1><p>${esc(D.meta.stay[1])}</p></header><section class="pad" id="stayList">${stayTab === 'amen' ? stayList() : roomList()}</section>`;
  const stayList = () => `<ul class="plates">${JDT.STAY.map(id => `<li><a href="#/v/${id}">${pic(wide(id))}<span class="pt"><b>${esc(V[id].n)}</b><i>${esc(X.best(id))}</i><span class="meta">${id === 'GrandPlaza' ? `<span class="st on">${T('fountain')} · ${nextShow(SHOWS[0]).txt}</span>` : stat(id)}<span>${fl(floorOf[id])}</span></span></span></a></li>`).join('')}</ul>`;

  /* ---------- 하트로 저장: 이 기기에만 저장한 순서대로 보관 ---------- */
  const kept = () => { try { const l = JSON.parse(store.get('jdt-saved')); return Array.isArray(l) ? l.filter(id => V[id]) : []; } catch { return []; } };
  const keep = l => store.set('jdt-saved', JSON.stringify(l));
  const heart = (id, on) => `<button type="button" class="ht" data-heart="${id}" aria-pressed="${on}" aria-label="${T(on ? 'unsave' : 'save')}: ${esc(V[id].n)}">${ic('heart')}</button>`;
  const notes = () => { try { return JSON.parse(store.get('jdt-notes')) || {}; } catch { return {}; } }; // 업장별 메모. 이 기기에만 보관
  const note = (id, v) => store.set('jdt-notes', JSON.stringify({ ...notes(), [id]: v || undefined }));
  const hoursNow = id => { // 저장한 곳의 한 줄: 영업 상태와 지금(닫혔으면 다음) 영업시간
    if (id === 'GrandPlaza') return `<span class="st on"><span class="sw">${T('fountain')}</span> <span class="sx">${String(SHOWS[0].from).padStart(2, '0')}:00\u2060–\u2060${SHOWS[0].to}:00</span></span>`;
    if (floorOf[id] === 'R') return T('roomsC'); const s = status(id), k = mode(s); if (!s) return ''; if (s.all) return stat(id);
    const d = kst().day, x = s.open ? HOURS[id].find(x => x.e === s.end && (on(x, d) || on(x, (d + 6) % 7))) : HOURS[id].find(x => x.s === s.at && on(x, s.day));
    return `<span class="st ${k}"><span class="sw">${T(MODES[k])}</span> <span class="sx">${dayWord(s)}${hm(x.s)}\u2060–\u2060${endHm(x.e)}</span></span>`;
  };
  const ideas = () => { // 저장한 곳이 비었을 때: 지금 어울리는 식당 둘과 시설 둘
    const was = H0.want, top = (w, n) => { H0.want = w; return picks().filter(id => isOpen(id)).slice(0, n); }, { m } = kst();
    try { const l = [...top(m >= 1260 || m < 300 ? 'drink' : 'eat', 2), ...top('rest', 2)]; return [...new Set([...l, 'InfinityPool', 'Noknamu', 'Lounge38', 'JjimjilSpa'])].slice(0, 4); } finally { H0.want = was; }
  };
  function savedPage() {
    const l = kept(), n = notes(), item = id => { const v = V[id], f = floorOf[id];
      return `<li data-id="${id}">${pic(v.i)}<div class="sa"><b><a class="nm" href="#/v/${id}">${esc(v.n)}</a> <a class="fl" href="#/floor/${f}">${esc(f === 'R' ? T('rooms') : fl(f))}</a></b><span class="vs"></span><label class="nt">${ic('pen')}<textarea rows="1" maxlength="100" enterkeyhint="done" placeholder="${T('noteAdd')}" aria-label="${T('note')}: ${esc(v.n)}">${esc(n[id] || '')}</textarea></label></div>
        <div class="sb">${heart(id, true)}<button type="button" class="gp" data-grip>${ic('grip')}</button></div></li>`; };
    return `<section class="levels kept">${l.length ? `<ul class="sv">${l.map(item).join('')}</ul>${timeBar()}${miniClock()}` : `<p class="none">${T('savedNo')}</p><h2>${T('recNow')}</h2><ul class="rc">${ideas().map(id => `<li>${vcard(id)}${heart(id, false)}</li>`).join('')}</ul>
      <nav class="go3">${[['dine', 'dine'], ['stay', 'fac'], ['shop', 'shop']].map(([h, t]) => `<a class="wide" href="#/${h}">${T(t)}</a>`).join('')}</nav>`}</section>`;
  }
  function wireSaved() {
    const ul = $('.sv'); if (!ul) return; const items = () => [...ul.children], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const name = () => items().forEach((li, i, a) => $('.gp', li).setAttribute('aria-label', `${T('move')}: ${V[li.dataset.id].n} ${i + 1}/${a.length}`));
    const store1 = () => { keep(items().filter(li => !li.classList.contains('gone')).map(li => li.dataset.id)); name(); };
    const slide = (fn, skip) => { // 자리를 바꾸고, 밀려난 카드는 부드럽게 이동
      const l = items().filter(x => x !== skip), y = l.map(x => x.offsetTop); fn(); if (!calm) l.forEach((x, i) => { const d = y[i] - x.offsetTop; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,.8,.2,1)' }); });
    };
    let g = null; name();
    const place = () => { // 손가락 위치에 카드를 맞추고, 이웃 카드의 절반을 넘으면 자리를 바꿈. 잡은 카드를 옮기면 손가락을 놓치므로 이웃을 옮긴다
      const li = g.li, want = g.y + scrollY - g.at;
      for (;;) {
        const up = li.previousElementSibling, dn = li.nextElementSibling;
        if (up && want < up.offsetTop + up.offsetHeight / 2) slide(() => li.after(up), li); else if (dn && want + li.offsetHeight > dn.offsetTop + dn.offsetHeight / 2) slide(() => li.before(dn), li); else break;
      }
      li.style.transform = `translateY(${want - li.offsetTop}px) scale(1.02)`;
    };
    const roll = () => { if (!g) return; if (Math.abs(g.y - g.y0) > 8) g.far = true; const d = !g.far ? 0 : g.y < 110 ? -7 : g.y > innerHeight - 180 ? 7 : 0; if (d) { scrollBy(0, d); place(); } g.raf = requestAnimationFrame(roll); };
    ul.addEventListener('pointerdown', e => {
      const b = e.target.closest('.gp'); if (!b || e.button) return; e.preventDefault(); b.focus({ preventScroll: true, focusVisible: false }); const li = b.closest('li');
      g = { li, b, y: e.clientY, y0: e.clientY, at: e.clientY + scrollY - li.offsetTop, raf: 0 }; b.setPointerCapture(e.pointerId); li.classList.add('up'); g.raf = requestAnimationFrame(roll); place();
    });
    ul.addEventListener('pointermove', e => { if (g) { g.y = e.clientY; place(); } });
    const drop = () => { if (!g) return; const li = g.li, from = li.style.transform; cancelAnimationFrame(g.raf); g = null; li.classList.remove('up'); li.style.transform = ''; if (!calm) li.animate([{ transform: from }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.3,.8,.2,1)' }); store1(); };
    for (const n of ['pointerup', 'pointercancel']) ul.addEventListener(n, drop);
    ul.addEventListener('keydown', e => { // 키보드: 손잡이에서 위아래 화살표
      const b = e.target.closest('.gp'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!b || !d) return; e.preventDefault(); const li = b.closest('li'), to = d < 0 ? li.previousElementSibling : li.nextElementSibling; if (!to) return;
      slide(() => d < 0 ? li.after(to) : li.before(to)); li.scrollIntoView({ block: 'nearest' }); store1();
    });
    ul.addEventListener('heart', store1);
    const fit = a => { a.style.height = 'auto'; a.style.height = a.scrollHeight + 'px'; }; // 긴 메모는 줄이 늘어남
    const fitAll = () => $$('.nt textarea').forEach(fit); fitAll(); document.fonts?.ready.then(fitAll);
    ul.addEventListener('input', e => { const a = e.target, v = a.value.replace(/\s*\n\s*/g, ' '); if (v !== a.value) a.value = v; fit(a); note(a.closest('li').dataset.id, v.trim()); });
    ul.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('textarea')) { e.preventDefault(); e.target.blur(); } });
  }
  let tip = 0;
  const toast = (msg = T('savedOk'), icon = 'heart', link = true) => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); $('#app').append(t); }
    t.innerHTML = `<span class="i-${icon}">${ic(icon)}${esc(msg)}</span>${link ? `<a href="#/saved">${T('seeList')}</a>` : ''}`; void t.offsetWidth; t.classList.add('on'); clearTimeout(tip); tip = setTimeout(() => t.classList.remove('on'), 3200); };
  function toggleHeart(b) {
    const id = b.dataset.heart, on = b.getAttribute('aria-pressed') !== 'true', li = b.closest('.sv li');
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${T(on ? 'unsave' : 'save')}: ${V[id].n}`); if (on && !matchMedia('(prefers-reduced-motion:reduce)').matches) $('.ic', b).animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    if (li) { li.classList.toggle('gone', !on); li.parentNode.dispatchEvent(new Event('heart')); return; } // 목록에서는 흐리게만 두어 다시 누르면 제자리로 되돌릴 수 있음
    const l = kept().filter(x => x !== id); keep(on ? [...l, id] : l); if (on) toast(); else $('#toast')?.classList.remove('on');
  }

  /* ---------- 공유: 업장, 이벤트, 저장한 목록의 주소를 보냄. 메모는 보내지 않음 ---------- */
  const base = () => location.origin + location.pathname; // 받는 사람이 자기 언어를 고르도록 언어와 시각은 빼고 보냄
  const listOf = a => [...new Set((a || '').split('-'))].filter(id => Object.hasOwn(V, id));
  const copy = async s => {
    try { await navigator.clipboard.writeText(s); return true; } catch { }
    const t = document.createElement('textarea'); t.value = s; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { } t.remove(); return ok;
  };
  async function share() {
    const [p, a] = location.hash.replace(/^#\/?/, '').split('/'), mine = p === 'saved' ? $$('.sv li:not(.gone)').map(li => li.dataset.id) : [];
    if (p === 'saved' && !mine.length) return;
    const url = base() + (p === 'saved' ? '#/list/' + mine.join('-') : location.hash), title = p === 'saved' || p === 'list' ? T('listTxt') : p === 'v' ? `${V[a].n} · ${T('brand')}` : document.title;
    if (navigator.share) try { return await navigator.share({ title, text: title, url }); } catch (e) { if (e.name === 'AbortError') return; }
    if (await copy(url)) toast(T('copied'), 'share', false); else showOv(`<div class="pad"><h2>${T('share')}</h2><p class="note">${T('noCopy')}</p><p class="url">${esc(url)}</p></div>`);
  }
  const listPage = ids => `<section class="pad"><h1>${T('list')}</h1><p class="note">${T('listTxt')}</p>${rows(ids)}<button type="button" class="wide main" data-keepall>${ic('heart')}${T('keepAll')}</button></section>`;

  /* ---------- 업장 상세 ---------- */
  function hoursTable(id) {
    if (id === 'GrandPlaza') return `<dl class="hours">${SHOWS.map(s => `<div><dt>${T(s.id)}</dt><dd>${String(s.from).padStart(2, '0')}:00–${s.to}:00</dd></div>`).join('')}</dl><p class="note">${T('showRule')}</p>`;
    const H = HOURS[id]; if (!H) return '';
    if (H[0].all) return `<dl class="hours"><div><dt>${T('daily')}</dt><dd>${T('h24')}</dd></div></dl>`;
    const span = d => { if (!d) return T('daily'); const n = X.days; return `${n[d[0]]}–${n[d[d.length - 1]]}`; };
    const used = new Set(H.flatMap(s => s.d || [0, 1, 2, 3, 4, 5, 6])), off = [1, 2, 3, 4, 5, 6, 0].filter(d => !used.has(d));
    return `<dl class="hours">${H.map(s => `<div><dt>${s.k ? T(s.k) + (s.d ? ` <small>${span(s.d)}</small>` : '') : span(s.d)}</dt><dd>${hm(s.s)}–${endHm(s.e)}</dd></div>`).join('')}${off.length ? `<div class="off"><dt>${off.map(d => X.days[d]).join(', ')}</dt><dd>${T('closed')}</dd></div>` : ''}</dl>`;
  }
  const stories = (l, key) => `<div class="tales">${l.map((s, i) => `<article>${s.i.length ? `<div class="snap${s.i.length > 1 ? ' many' : ''}">${s.i.map(k => pic(k)).join('')}</div>` : ''}<h3>${esc(s.t)}</h3><p>${esc(s.c)}</p>${s.b ? `<button type="button" class="link" data-tale="${key}:${i}">${T('more')}${ic('next')}</button>` : ''}</article>`).join('')}</div>`;
  const brandTile = (b, id, i) => `<li><button type="button" data-brand="${id}:${i}">${pic(b.i[0])}<b>${esc(b.t)}</b></button></li>`;
  function venue(id) {
    const v = V[id]; if (!v) return home();
    const c = catOf[id], room = JDT.ROOMS.find(r => r.id === id), f = floorOf[id], g = v.g.length ? v.g : [v.i], best = X.best(id), note = X.note(id);
    const isShop = c === 'shop', docs = v.p || [], t = JDT.TEL[id], docName = c === 'dine' ? T('fullMenu') : room ? T('layout') : T('fee');
    const acts = [...docs.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${ic('doc')}${docs.length > 1 ? `${docName} · ${esc(n)}` : docName}</a>`),
      t ? `<a href="${tel(t)}">${ic('call')}${t}</a>` : '', JDT.MAIL[id] ? `<a href="mailto:${JDT.MAIL[id]}">${ic('mail')}${T('mail')}</a>` : '',
      v.v ? `<button type="button" data-video="${v.v}">${ic('play')}${T('video')}</button>` : ''].join('');
    const menu = (v.m || []).filter(x => x.t), noPrice = menu.every(x => !x.c), cut = 8;
    const menuHtml = menu.length ? `<section class="pad"><h2>${c === 'casino' ? T(id === 'LotteTourClub' ? 'perks' : 'games') : noPrice ? T('stations') : T('menu')}</h2><ul class="menu${menu.length > cut + 2 ? ' cut' : ''}">${menu.map(x => `<li>${pic(x.i)}<b>${esc(x.t)}</b>${x.c ? `<span>${esc(x.c.replace(/[￦₩]\s*/g, '₩'))}</span>` : ''}</li>`).join('')}</ul>${menu.length > cut + 2 ? `<button type="button" class="wide" data-uncut>${T('showAll', { n: menu.length })}</button>` : ''}</section>` : '';
    const mapHtml = JDT.MAP[f] && JDT.MAP[f].pins[id] ? `<section class="pad"><h2>${T('where')}</h2>${mapBox(f, id)}</section>` : '';
    const brands = isShop ? `<section class="pad"><h2>${T('brands', { n: v.s.length })}</h2><ul class="brands">${v.s.map((b, i) => brandTile(b, id, i)).join('')}</ul></section>` : '';
    const tales = !isShop && v.s?.length ? `<section class="pad"><h2>${T('about')}</h2>${stories(v.s, id)}</section>` : '';
    const mates = FLOORS.find(x => x.f === f).v.filter(x => x !== id && (room || catOf[x] !== 'shop' || isShop)), near = room ? mates : sortNow(mates);
    return `<article class="venue ${c}"><div class="hero"><div class="snap many" data-gal="${id}">${g.slice(0, 6).map((k, i) => pic(k, v.n, i === 0)).join('')}</div><button type="button" class="cnt" data-photos="${id}">${T('photos', { n: g.length })}</button></div>
      <header class="vh"><a class="vf" href="#/floor/${f}" aria-label="${esc(fl(f))}">${f === 'R' ? ic('floors') : f + '<small>F</small>'}</a><div><h1>${esc(v.n)}</h1><p>${esc(v.d === 'Modern Korean Casino' ? '' : v.d)}</p></div>${heart(id, kept().includes(id))}</header>
      <div class="pad facts">${stat(id)}${best ? `<p class="best">${esc(best)}</p>` : ''}${c === 'casino' ? `<p class="best">${T('casinoNote')}</p>` : ''}${room ? `<dl class="hours"><div><dt>${T('size')}</dt><dd>${room.m2}m²</dd></div><div><dt>${T('view')}</dt><dd>${room.view.map(x => T(x)).join(' / ')}</dd></div><div><dt>${T('bed')}</dt><dd>${room.bed.map(x => T(x)).join(' / ')}</dd></div></dl>` : hoursTable(id)}${note ? `<p class="note">${esc(note)}</p>` : ''}${acts ? `<div class="acts">${acts}</div>` : ''}</div>
      ${isShop ? mapHtml + brands : menuHtml + tales + mapHtml}
      ${room ? `<section class="pad"><h2>${T('allRooms')}</h2><p class="note">${D.rooms.map(x => esc(x.t)).join(' · ')}</p></section>` : ''}
      <section class="pad"><h2>${room ? T('rooms') : T('same')}</h2><div class="rail sm">${near.map(x => `<a class="card" href="#/v/${x}">${pic(V[x].i)}<b>${esc(V[x].n)}</b>${isShop ? '' : stat(x)}</a>`).join('')}</div></section></article>`;
  }

  /* ---------- 이벤트·추천 글 ---------- */
  const blocks = b => b.map(x => x.h ? `<h3>${esc(x.h)}</h3>` : x.p ? `<p>${esc(x.p).replace(/[₩￦]\s*(?=\d)/g, '₩')}</p>` : x.i ? pic(x.i) : x.v ? `<button type="button" class="wide" data-video="${x.v}">${ic('play')}${T('video')}</button>`
    : x.l ? (V[x.l] ? rows([x.l]) : '') : x.s ? `<div class="rail sm">${x.s.map(s => `<figure class="card">${pic(s.i)}${s.t ? `<figcaption><b>${esc(s.t)}</b>${s.c ? `<small>${esc(s.c)}</small>` : ''}</figcaption>` : ''}</figure>`).join('')}</div>` : '').join('');
  function places(b) {
    const parts = []; for (const x of b) { if (x.h || !parts.length) parts.push([]); parts[parts.length - 1].push(x); }
    const idOf = p => p.find(x => x.l && V[x.l])?.l, ids = parts.map(idOf).filter(Boolean);
    if (ids.length < 2) return `<div class="blocks">${blocks(b)}</div>`;
    let n = 0;
    return `<div class="jump">${ids.map((id, i) => `<button type="button" data-jump="${i + 1}"><i>${i + 1}</i>${esc(X.short(id))}</button>`).join('')}</div>` + parts.map(p => {
      const id = idOf(p); if (!id) return `<div class="blocks">${blocks(p)}</div>`; n++;
      return `<section class="place" id="pl${n}"><a class="plh" href="#/v/${id}"><i>${n}</i><span><b>${esc(V[id].n)}</b><small>${fl(floorOf[id])}</small>${stat(id)}</span>${ic('next')}</a><div class="blocks">${pic(wide(id), V[id].n)}${blocks(p.filter(x => !x.h && !x.i && x.l !== id))}</div></section>`;
    }).join('');
  }
  const EV_LINK = { 1: ['JjimjilSpa'], 3: ['RosebaySpa'], 5: [] };
  const event = i => { const e = D.events[i]; if (!e) return home(); return `<article class="event"><div class="snap${e.i.length > 1 ? ' many' : ''}">${e.i.map((k, j) => pic(k, '', j === 0)).join('')}</div><div class="pad"><h1>${esc(e.t)}</h1><p class="lead">${esc(e.c)}</p>${EV_LINK[i]?.length ? rows(EV_LINK[i]) : ''}${i == 5 ? `<a class="wide" href="#/shop">${T('shop')}${ic('next')}</a>` : ''}${places(e.b || [])}</div></article>`; };

  /* ---------- 라우팅 ---------- */
  // 많이 찾는 세 곳은 사진과 함께 한 묶음으로: [주소, 이름, 아이콘, 설명, 사진]
  const MENU = [['dine', 'dine', 'dine', 'm_dine', ['Noknamu', 0]], ['stay', 'fac', 'stay', 'm_fac', ['InfinityPool', 1]], ['shop', 'shop', 'shop', 'm_shop', ['womentrendy', 1]]];
  const wide = id => V[id].g[0] || V[id].i; // 큰 카드에는 작은 목록 사진(300px) 대신 선명한 상세 사진(720px)
  const shot = ([id, n]) => V[id].g[n] || V[id].i;
  const HM = '<span class="hm" aria-hidden="true"><i></i><i></i><i></i></span>';
  const menu = () => { const h = location.hash.replace(/^#\/?/, ''), here = u => h === u ? ' aria-current="page"' : '', plain = (u, k, i, d, c) => `<a class="${c}" href="#/${u}"${here(u)}>${ic(i)}<span><b>${T(k)}</b><small>${T(d)}</small></span>${c.startsWith('mf') ? ic('next') : ''}</a>`;
    showOv(`<nav class="mn" aria-label="${T('menuT')}"><div class="mt"><a class="hy" href="#/" aria-label="${T('home')}"${h ? '' : ' aria-current="page"'}>${ic('home')}</a><button type="button" class="find" data-search="all">${ic('search')}${T('search')}</button>
      <div class="lx"><div class="ex"><button type="button" class="xh" data-langs aria-expanded="false" aria-label="${T('lang')} / Language"><span>${T('lang')}</span>${ic('globe')}</button><div class="xl" role="group" aria-label="${T('lang')}" inert>${JDT.LANGS.map(l => `<button type="button" data-set="${l.id}" lang="${l.html}" aria-pressed="${l.id === lang}">${l.name}</button>`).join('')}</div></div></div></div>
    ${plain('floor', 'floors', 'floors', 'm_floor', 'mf')}
    ${kept().length ? plain('saved', 'saved', 'heart', 'm_saved', 'mf sm1').replace('</b>', ` <em>${kept().length}</em></b>`) : ''}
    <ul class="mg">${MENU.map(([u, k, i, d, g]) => `<li><a class="${k}" href="#/${u}"${here(u)}>${pic(shot(g), '', true)}${ic(i)}<span><b>${T(k)}</b><small>${T(d)}</small></span></a></li>`).join('')}</ul>
    <div class="ms">${plain('casino', 'casino', 'casino', 'm_casino', 'mq')}${plain('stay/rooms', 'rooms', 'bed', 'm_rooms', 'mq')}</div>
    ${canInstall() ? `<button type="button" class="mf ins" data-install>${ic('install')}<span><b>${T('install')}</b><small>${T('m_install')}</small></span></button>` : ''}
    <section class="hp"><h2><button type="button" data-help aria-expanded="false" aria-controls="hpb">${T('help')}<i>${ic('next')}</i></button></h2><div id="hpb" inert><div><a class="big" href="tel:15331234">${ic('call')}<span><small>${T('helpC')}</small>1533-1234</span></a>
      <p>${T('follow')} <a href="${JDT.SNS.ig}" target="_blank" rel="noopener">Instagram</a> <a href="${JDT.SNS.xhs}" target="_blank" rel="noopener">${T('xhs')}</a></p>
      <p class="shows">${SHOWS.map(s => `<a href="#/v/GrandPlaza">${T(s.id)} ${nextShow(s).txt}</a>`).join('')}</p></div></div></section></nav>`, 'float'); };
  /* ---------- 홈 화면에 추가: 안드로이드는 바로 설치, 아이폰은 방법 안내 ---------- */
  I.install = '<path d="M7 3h10v18H7zM12 7.5v7M9 12l3 3 3-3"/>';
  let ask = null; const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const canInstall = () => !matchMedia('(display-mode:standalone)').matches && !navigator.standalone && (ask || IOS);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { ask = null; });
  function install() {
    if (ask) { const e = ask; ask = null; closeOv(); e.prompt(); return; }
    showOv(`<div class="pad"><h2>${T('install')}</h2><ol class="steps"><li>${T('ios1')} ${ic('share')}</li><li>${T('ios2')}</li></ol>${kept().length ? `<p class="note">${T('iosNote')}</p>` : ''}</div>`);
  }
  const pos = {}; let cur = null;
  function render(keep) {
    const h = location.hash.replace(/^#\/?/, ''), [p, a] = h.split('/');
    const NAME = { floor: 'floors', dine: 'dine', shop: 'shop', casino: 'casino', stay: a === 'rooms' ? 'rooms' : 'fac', saved: 'saved', list: 'list' };
    if (p && (!NAME[p] || (p === 'list' && !listOf(a).length)) && !(p === 'v' && V[a]) && !(p === 'event' && D.events[+a])) { history.replaceState(history.state, '', '#/'); return render(keep); } // 없는 주소는 홈으로
    const view = $('#view'), deep = p === 'v' || p === 'event' || p === 'list';
    if (cur !== null && !keep) pos[cur] = scrollY;
    if (p === 'stay') stayTab = a === 'rooms' ? 'rooms' : 'amen';
    const html = p === 'floor' ? levels(a) : p === 'dine' ? dine() : p === 'shop' ? shop() : p === 'casino' ? casino() : p === 'stay' ? stay() : p === 'saved' ? savedPage() : p === 'list' ? listPage(listOf(a)) : p === 'v' ? venue(a) : p === 'event' ? event(+a) : home();
    view.innerHTML = html; view.className = 'p-' + (p || 'home');
    document.body.dataset.page = p || 'home';
    const time = p === 'floor' ? 'floors' : p === 'saved' ? 'saved' : '', sub = deep || time; $('#top').className = sub ? 'deep' : '';
    $('#top').innerHTML = (sub ? `<button type="button" data-back aria-label="${T('back')}">${ic('back')}</button>${time ? `<h1 class="tt">${T(time)} <span class="when" id="fw"></span></h1>` : `<span class="tt">${esc(p === 'v' ? V[a]?.n : T(p === 'list' ? 'list' : 'evt'))}</span>`}` : `<a class="logo" href="#/">${T('brand')}</a>`)
      + (deep || (p === 'saved' && kept().length) ? `<button type="button" data-share aria-label="${T('share')}">${ic('share')}</button>` : '')
      + `<button type="button" data-menu aria-label="${T('menuT')}">${HM}</button>`;
    if (!p || $('#scene', view)) wireHome();
    if ($('.levels', view)) wireLevels(); if (p === 'saved') wireSaved(); $('#toast')?.classList.remove('on');
    if ($('#scene')) document.body.dataset.page = 'home'; bgNow();
    document.title = (p === 'v' ? V[a].n + ' · ' : p === 'event' ? D.events[+a].t + ' · ' : p ? T(NAME[p]) + ' · ' : '') + T('brand');
    if (!keep) { cur = h; history.replaceState({ ...history.state, seen: 1 }, ''); clockY = 0; scrollTo(0, back ? pos[h] || 0 : p === 'floor' && a ? stopY(a) : 0); }
    spy();
    back = false;
  }
  let back = false;
  let skipPop = false;
  addEventListener('popstate', e => { if (skipPop) skipPop = false; else if (ovOpen) { hideOv(); } else back = !!(e.state && e.state.seen); }); // 새 링크로 이동할 때도 이 이벤트가 오므로, 이미 본 화면일 때만 뒤로가기로 처리
  addEventListener('hashchange', () => { if (ovOpen) hideOv(); if (D) render(); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- 겹침 화면(시트) ---------- */
  let ovOpen = false, lastFocus = null;
  function showOv(html, cls) {
    lastFocus = document.activeElement; const o = $('#ov'), float = cls === 'float', from = $('[data-menu]')?.getBoundingClientRect(); clearTimeout(bye); o.className = cls || ''; document.body.classList.toggle('mo', float);
    if (float) { // 누른 버튼 자리에서 X로 바뀌고, 그 아래로 말풍선이 열림
      o.style.setProperty('--bx', from.left + 22 + 'px'); o.style.setProperty('--by', from.top + 'px');
      o.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><button type="button" class="hx" data-close aria-label="${T('close')}">${HM}</button><i class="tail"></i><div class="sheet">${html}</div></div>`;
    } else o.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><button type="button" class="x" data-close aria-label="${T('close')}">${ic('close')}</button>${html}</div>`;
    o.hidden = false; if (float) { void o.offsetWidth; o.classList.add('open'); } document.body.classList.add('lock'); $('#app').inert = true;
    if (!ovOpen) history.pushState({ ov: 1 }, ''); ovOpen = true; ($('input', o) || $('.x,.hx', o)).focus();
  }
  let bye = 0;
  function hideOv() {
    ovOpen = false; const o = $('#ov'), end = () => { o.hidden = true; o.innerHTML = ''; o.className = ''; document.body.classList.remove('mo'); };
    if (o.classList.contains('float')) { o.classList.remove('open'); o.classList.add('out'); bye = setTimeout(end, 240); } else end();
    document.body.classList.remove('lock'); $('#app').inert = false; if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true }); }
  const closeOv = () => { if (ovOpen) { hideOv(); skipPop = true; history.back(); } }; // 화면은 바로 닫고 방문 기록은 뒤따라 정리

  function photos(id) { showOv(`<div class="photos">${V[id].g.map(k => pic(k, V[id].n)).join('')}</div>`, 'full'); }
  function brand(id, i) { const b = V[id].s[i]; showOv(`<div class="snap${b.i.length > 1 ? ' many' : ''}">${b.i.map(k => pic(k, b.t)).join('')}</div><div class="pad"><h2>${esc(b.t)}</h2><p>${esc(b.c)}</p>${b.b ? `<div class="blocks">${blocks(b.b)}</div>` : ''}${rows([id])}${b.u ? `<a class="wide" href="${esc(b.u)}" target="_blank" rel="noopener">${T('lookbook')}</a>` : ''}</div>`); }
  function tale(key, i) { const s = (key === 'rooms' ? D.rooms : V[key].s)[i]; showOv(`<div class="pad"><h2>${esc(s.t)}</h2><p>${esc(s.c)}</p><div class="blocks">${blocks(s.b)}</div></div>`); }
  function video(v) { const [id, h] = v.split(':'); showOv(`<iframe src="https://player.vimeo.com/video/${id}?autoplay=1&muted=1${h ? '&h=' + h : ''}" allow="autoplay;fullscreen" allowfullscreen title="${T('video')}"></iframe>`, 'full vid'); }

  /* ---------- 검색: 장소, 메뉴, 브랜드 ---------- */
  function search(kind) {
    showOv(`<div class="pad sr"><label class="field">${ic('search')}<input id="q" type="search" autocomplete="off" placeholder="${T(kind === 'brand' ? 'findBrand' : 'search')}" aria-label="${T('search')}"></label><div id="hits" aria-live="polite"></div></div>`, 'full');
    const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/ʌ/g, 'a').replace(/[\s'’.,·&-]/g, ''), bx = brandIx();
    // 다른 이름으로 찾기: 한 글자는 똑같을 때만, 두 글자부터 앞부분 일치, 한글·한자·가나는 가운데 일치도, 문장 속에 낱말이 들어 있어도 찾음("수영장 어디예요")
    const latin = w => /^[\x00-\x7f]+$/.test(w), hit = (ws, q) => ws.split(' ').map(norm).some(w => w && (w === q || (q.length > 1 && w.startsWith(q)) || (!latin(w) && q.length > 1 && w.includes(q)) || (w.length > (latin(w) ? 3 : 1) && q.includes(w))));
    const bw = Object.fromEntries(Object.entries(JDT.BRAND_WORDS).map(([k, w]) => [norm(k), w])), same = (ws, q) => ws.split(' ').some(w => norm(w) === q), isB = (t, q) => norm(t).includes(q) || (bw[norm(t)] && hit(bw[norm(t)], q));
    const dx = dineAll.flatMap(id => (V[id].m || []).filter(x => x.t).map(x => ({ id, x })));
    const go = () => {
      const q = norm($('#q').value), out = [];
      if (!q) { $('#hits').innerHTML = kind === 'brand' ? `<h3>${T('brandT')}</h3><ul class="names">${bx.slice().sort((a, b) => a.b.t.localeCompare(b.b.t)).map(b => `<li><button type="button" data-brand="${b.id}:${b.i}"><b>${esc(b.b.t)}</b><small>${esc(V[b.id].n)} · ${fl(floorOf[b.id])}</small></button></li>`).join('')}</ul>` : rows(sortNow(dineAll).slice(0, 3)); return; }
      const all = kind !== 'brand', lv = all && q.match(/^l?(\d{1,2})(층|f|楼|樓|階|floor)?$/), F = lv && FLOORS.find(x => x.f === lv[1]);
      const go2 = [...(F ? [[`#/floor/${F.f}`, fl(F.f), X.floor(F.f)]] : []), ...(all ? JDT.PAGES.filter(x => norm(T(x[1])) === q || hit(x[3], q)).map(x => ['#/' + x[0], T(x[1]), T(x[2])]) : [])], ev = all ? D.events.map((e, i) => [`#/event/${i}`, e.t, e.c]).filter(e => hit(JDT.EVENT_WORDS, q) || norm(e[1]).includes(q)) : [];
      const links = (h, l) => l.length && out.push(`<h3>${T(h)}</h3><ul class="names">${l.map(([u, n, d]) => `<li><a href="${u}"><b>${esc(n)}</b><small>${esc(d)}</small></a></li>`).join('')}</ul>`); links('pages', go2);
      const pl = all ? [...new Set([...Object.keys(V).filter(id => norm(V[id].n).includes(q)), ...JDT.WORDS.filter(x => hit(x[1], q)).sort((x, y) => same(y[1], q) - same(x[1], q)).flatMap(x => x[0]), ...Object.keys(V).filter(id => norm(V[id].d + id + X.best(id)).includes(q))])].slice(0, 8) : []; if (pl.length) out.push(`<h3>${T('places')}</h3>${rows(pl)}`); links('evt', ev);
      const ds = kind === 'brand' ? [] : dx.filter(d => norm(d.x.t).includes(q)).slice(0, 12); if (ds.length) out.push(`<h3>${T('dishes')}</h3><ul class="names">${ds.map(d => `<li><a href="#/v/${d.id}"><b>${esc(d.x.t)}</b><small>${esc(d.x.c.replace(/[￦₩]\s*/g, '₩'))} · ${esc(V[d.id].n)} · ${fl(floorOf[d.id])}</small></a></li>`).join('')}</ul>`);
      const bs = bx.filter(b => isB(b.b.t, q)).slice(0, 30); if (bs.length) out.push(`<h3>${T('brandT')}</h3><ul class="names">${bs.map(b => `<li><button type="button" data-brand="${b.id}:${b.i}"><b>${esc(b.b.t)}</b><small>${esc(V[b.id].n)} · ${fl(floorOf[b.id])}</small></button></li>`).join('')}</ul>`);
      $('#hits').innerHTML = out.join('') || `<p class="note">${T('noHit')}</p><a class="wide" href="tel:15331234">${ic('call')}${T('askTel')} 1533-1234</a>`;
    };
    $('#q').addEventListener('input', go); go();
  }

  /* ---------- 언어: 처음 한 번만 묻고 기억 ---------- */
  const guess = () => { for (const n of navigator.languages || [navigator.language || 'en']) { const x = n.toLowerCase(); if (x.startsWith('ko')) return 'ko'; if (x.startsWith('ja')) return 'jp'; if (/^zh.*(tw|hk|mo|hant)/.test(x)) return 'tc'; if (x.startsWith('zh')) return 'sc'; if (x.startsWith('en')) return 'en'; } return 'en'; };
  const langButtons = first => JDT.LANGS.slice().sort((a, b) => (b.id === first) - (a.id === first)).map(l => `<button type="button" data-set="${l.id}" lang="${l.html}" class="${l.id === first ? 'on' : ''}"><b>${l.name}</b><span>${l.hi}</span></button>`).join('');
  function firstVisit() {
    const g = guess(); X = JDT.text(g); document.documentElement.lang = JDT.LANGS.find(l => l.id === g).html;
    document.body.classList.add('welcome'); BG.to(kst().m); $('#view').innerHTML = `<section class="langs"><div class="hi"><h1>Jeju<br>Dream Tower</h1><p>${T('langOnce')}<br>${T('langLater')}</p></div><div class="lb">${langButtons(g)}</div></section>`;
  }
  function setLang(id) {
    return new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = `data/${id}.js`;
      s.onload = () => { stash(id); lang = id; D = window.JDT_DATA; V = D.venues; X = JDT.text(id); document.documentElement.lang = JDT.LANGS.find(l => l.id === id).html; document.body.className = 'l-' + id; store.set('jdt-lang', id); s.remove(); ok(); };
      s.onerror = no; document.head.append(s);
    });
  }

  /* ---------- 오프라인: 고른 언어의 내용과 목록 사진을 이 기기에 보관 ---------- */
  const stash = id => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(r => setTimeout(() => r.active.postMessage({ keep: [`data/${id}.js`, ...(navigator.connection?.saveData ? [] : [...new Set(Object.values(V).map(v => `img/${v.i}.webp`)), ...Object.keys(JDT.MAP).map(f => `img/map${f}-${id === 'ko' ? 'ko' : 'en'}.webp`)])] }), 4000)).catch(() => { });
  };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  const offline = () => { if (D && !navigator.onLine) toast(T('offline'), 'globe', false); };
  addEventListener('offline', offline);
  addEventListener('error', e => { // 받지 못한 사진: 큰 사진 자리에는 보관한 목록 사진을, 나머지는 빈칸을 보여 줌
    const m = e.target; if (!(m instanceof HTMLImageElement) || m.src.startsWith('data:')) return; const id = m.closest('[data-gal]')?.dataset.gal, k = id && !m.dataset.alt && m.matches(':first-child') && `img/${V[id].i}.webp`;
    m.dataset.alt = 1; m.src = k || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  }, true);

  /* ---------- 누르기 ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a,button'), gal = e.target.closest('[data-gal]');
    if (!a) { if (gal && e.target.matches('img')) photos(gal.dataset.gal); else if (e.target.id === 'ov') closeOv(); return; }
    const d = a.dataset;
    if (a.matches('a[href^="#"]')) { // 층 전환과 시트 안 이동은 방문 기록을 쌓지 않음
      if ('rep' in d || ovOpen) { e.preventDefault(); const u = a.getAttribute('href'); if (location.hash === u) { if (ovOpen) closeOv(); } else { if (ovOpen) { hideOv(); pos[cur] = scrollY; } location.replace(u); } }
      else if (a.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); if ($('.rc') && kept().length) return render(); scrollTo({ top: 0, behavior: 'smooth' }); }
      return;
    }
    if (d.set) { const first = !D; if (first) a.classList.add('on'); setLang(d.set).then(() => { if (ovOpen) closeOv(); render(!first); }); return; }
    if ('close' in d) closeOv();
    else if ('share' in d) share();
    else if ('install' in d) install();
    else if ('clock' in d) openClock(!e.detail);
    else if ('keepall' in d) { keep([...new Set([...kept(), ...listOf(location.hash.split('/')[2])])]); toast(); }
    else if ('back' in d) { if (history.length > 1 && cur && Object.keys(pos).length) history.back(); else location.hash = '#/'; }
    else if ('menu' in d) menu();
    else if (d.sheet) d.sheet === 'events' ? evSheet() : alsoSheet();
    else if (d.search) search(d.search);
    else if (d.word || 'langs' in d) { const x = a.parentNode, was = x.classList.contains('on'); fold(); spread(x, !was); }
    else if (d.opt) choose(...d.opt.split(':'));
    else if ('help' in d) { const n = a.getAttribute('aria-expanded') !== 'true', b = $('#hpb'); a.setAttribute('aria-expanded', n); b.inert = !n; b.classList.toggle('on', n); if (n) setTimeout(() => b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 320); }
    else if (d.heart) toggleHeart(a);
    else if (d.spot) { H0.id = d.spot; draw(); }
    else if (d.dial) toFloor(d.dial);
    else if ('now' in d) { windClock(); H0.v = null; if ($('#scene')) ride(); else { H0.id = null; drawLevels(); } }
    else if (d.dine) { dineF = d.dine; press(a); $('#dineList').innerHTML = dineList(); const y = $('#dineList').offsetTop - 120; if (scrollY > y) scrollTo(0, y); }
    else if (d.go) { if (d.go === 'R') $('[data-fold=Rrooms]').open = true; scrollTo({ top: stopY(d.go), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
    else if (d.map) { shopMap = d.map; press(a); $('#shopMap').innerHTML = mapBox(shopMap); }
    else if (d.jump) $('#pl' + d.jump).scrollIntoView({ behavior: 'smooth' });
    else if (d.photos) photos(d.photos);
    else if (d.video) video(d.video);
    else if (d.brand) { const [id, i] = d.brand.split(':'); brand(id, +i); }
    else if (d.tale) { const [k, i] = d.tale.split(':'); tale(k, +i); }
    else if ('uncut' in d) { a.previousElementSibling.classList.remove('cut'); a.remove(); }
  });
  const press = b => { $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
  addEventListener('pointerdown', e => { if (!e.target.closest('.ex.on')) fold(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !fold()) closeOv(); });

  // 분이 바뀌면 홈의 시각·상태를 새로 고침
  let tick = kst().m; setInterval(() => { const m = kst().m; if (m === tick || !D || ovOpen) return; tick = m; if (!cur) draw(); else bgNow(); if ($('.levels')) drawLevels(); }, 5000);

  const asked = new URLSearchParams(location.search).get('lang'), saved = store.get('jdt-lang');
  const pick = JDT.LANGS.some(l => l.id === asked) ? asked : JDT.LANGS.some(l => l.id === saved) ? saved : null;
  pick ? setLang(pick).then(() => { render(); offline(); }) : firstVisit();
}
