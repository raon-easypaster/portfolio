// 쉬운목사의 AI 작업실 — data/projects.json 을 읽어 화면을 그립니다.
(() => {
  const CATS = ['사역 자동화', '웹·앱', 'AI 교육', '출판', 'AI 운영체계'];
  const STATUS = { '운영 중': 'run', '진행 중': 'wip', '완료': 'done' };
  const SECTIONS = [
    ['problem', '문제'], ['approach', '설계'], ['build', '구현'],
    ['outcome', '성과'], ['lessons', '다음에 고칠 점'],
  ];
  // 링크 중 "바로 열어 볼 수 있는 작업"으로 세지 않을 곳(소스 저장소·영상·블로그 등)
  const NOT_LIVE = /github\.com|youtube\.com|youtu\.be|blog\.naver\.com|ieumoffice\.com/;

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let P = [];
  let byId = new Map();
  const state = { cat: '전체', q: '' };

  const badges = (p) => {
    let h = `<span class="badge badge-${STATUS[p.status] || 'done'}">${esc(p.status)}</span>`;
    if (!p.verified) h += ' <span class="badge badge-check" title="근거가 부족해 확인이 필요한 작업입니다">확인 필요</span>';
    if (p.group) h += ` <span class="badge badge-group">${esc(p.group)}</span>`;
    return h;
  };
  const isDefaultThumb = (p) => /\/default-/.test(p.thumbnail);
  const imgAlt = (p) => (isDefaultThumb(p) ? `${p.category} 분야 기본 그림` : `${p.title} 화면`);
  const img = (p, eager = false) =>
    `<img src="${esc(p.thumbnail)}" alt="${esc(imgAlt(p))}" width="1200" height="750" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const isLive = (p) => p.links.some((l) => l.verified && !NOT_LIVE.test(l.url));

  function renderStats() {
    $('[data-stat="count"]').textContent = P.length;
    $('[data-stat="live"]').textContent = P.filter(isLive).length;
  }

  function renderFeatured() {
    const F = P.filter((p) => p.featured);
    $('#featured-list').innerHTML = F.map((p, i) => {
      const hl = p.outcome || p.build;
      return `<li class="feature">
        <div class="feature-media">${img(p, i === 0)}</div>
        <div>
          <p class="feature-no">${String(i + 1).padStart(2, '0')} · ${esc(p.category)}</p>
          <h3>${esc(p.title)}</h3>
          <p class="summary">${esc(p.summary)}</p>
          ${hl ? `<p class="highlight">${esc(hl)}</p>` : ''}
          <div class="meta">${badges(p)}<span class="badge badge-group">${esc(p.period)}</span></div>
          <a class="more" href="#/p/${esc(p.id)}">만든 까닭과 과정 보기 <span aria-hidden="true">→</span></a>
        </div>
      </li>`;
    }).join('');
  }

  function renderChips() {
    const n = (c) => (c === '전체' ? P.length : P.filter((p) => p.category === c).length);
    $('#chips').innerHTML = ['전체', ...CATS].map((c) =>
      `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${state.cat === c}">${esc(c)}<span class="n">${n(c)}</span></button>`
    ).join('');
  }

  function matches(p) {
    if (state.cat !== '전체' && p.category !== state.cat) return false;
    if (!state.q) return true;
    const hay = [p.title, p.summary, p.category, p.build, p.outcome, p.group, ...(p.stack || [])].join(' ').toLowerCase();
    return state.q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
  }

  function renderGrid() {
    const list = P.filter(matches);
    $('#result-count').textContent = `${state.cat === '전체' ? '전체' : state.cat}${state.q ? ` · "${state.q}"` : ''} — ${list.length}개`;
    $('#grid').innerHTML = list.length
      ? list.map((p) => `<li class="card">
          <button type="button" class="card-btn" data-id="${esc(p.id)}" aria-label="${esc(p.title)} 자세히 보기">
            <div class="card-img">${img(p)}</div>
            <div class="card-body">
              <span class="card-cat">${esc(p.category)}${p.featured ? ' · 대표작' : ''}</span>
              <span class="card-title">${esc(p.title)}</span>
              <span class="card-sum">${esc(p.summary)}</span>
              <span class="meta">${badges(p)}</span>
            </div>
          </button>
        </li>`).join('')
      : '<li class="empty">찾는 작업이 없습니다. 다른 낱말로 찾아보세요.</li>';
  }

  function renderAudience() {
    // 교육 대상: AI 교육 원고에서 확인된 대상만 적습니다.
    const who = ['목회자', '선교사·선교 현장 선생님', '사회복지사', '교회학교 교사', '지역아동센터·돌봄센터 선생님', 'AI를 처음 만나는 분'];
    $('#audience').innerHTML = who.map((w) => `<li>${esc(w)}</li>`).join('');
  }

  // ── 상세 창 ──
  const dlg = $('#detail');
  let lastFocus = null;

  function splitList(s) {
    const parts = s.split(' / ').map((x) => x.trim()).filter(Boolean);
    return parts.length > 1 ? `<ul>${parts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(s)}</p>`;
  }

  function openDetail(id) {
    const p = byId.get(id);
    if (!p) return;
    const secs = SECTIONS.filter(([k]) => p[k]).map(([k, label]) =>
      `<section class="d-sec"><h3>${label}</h3>${k === 'build' ? splitList(p[k]) : `<p>${esc(p[k])}</p>`}</section>`
    ).join('');
    const links = p.links.length
      ? `<section class="d-sec"><h3>링크</h3><ul class="links">${p.links.map((l) =>
          `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}<span class="sr-only">(새 창)</span></a></li>`).join('')}</ul></section>`
      : '';
    $('#d-body').innerHTML = `
      <p class="d-cat">${esc(p.category)}${p.period ? ` · ${esc(p.period)}` : ''}</p>
      <h2 class="d-title" id="d-title">${esc(p.title)}</h2>
      <div class="meta">${badges(p)}</div>
      <div class="d-img">${img(p, true)}</div>
      <p class="d-sum">${esc(p.summary)}</p>
      ${secs}
      ${p.stack && p.stack.length ? `<section class="d-sec"><h3>쓴 도구</h3><ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>` : ''}
      ${links}
      ${p.note ? `<p class="d-note">${esc(p.note)}</p>` : ''}
      ${!p.verified ? '<p class="d-check"><strong>확인 필요</strong> — 이 작업은 근거 자료가 부족해 내용 일부를 아직 확인하지 못했습니다.</p>' : ''}`;
    if (!dlg.open) {
      lastFocus = document.activeElement;
      dlg.showModal();
    }
    dlg.scrollTop = 0;
    $('#d-close').focus();
    document.title = `${p.title} — 쉬운목사의 AI 작업실`;
  }

  function closeDetail() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener('close', () => {
    document.title = '쉬운목사의 AI 작업실 — 이광복 목사 포트폴리오';
    if (location.hash.startsWith('#/p/')) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDetail(); });
  $('#d-close').addEventListener('click', closeDetail);

  function route() {
    const m = location.hash.match(/^#\/p\/([\w-]+)$/);
    if (m) openDetail(m[1]); else closeDetail();
  }

  // ── 이벤트 ──
  $('#chips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.cat = b.dataset.cat;
    renderChips();
    renderGrid();
    $(`.chip[data-cat="${state.cat}"]`).focus();
  });
  let t;
  $('#q').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => { state.q = e.target.value.trim(); renderGrid(); }, 120);
  });
  $('#grid').addEventListener('click', (e) => {
    const b = e.target.closest('.card-btn');
    if (b) location.hash = `#/p/${b.dataset.id}`;
  });
  window.addEventListener('hashchange', route);

  fetch('data/projects.json')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      P = data;
      byId = new Map(P.map((p) => [p.id, p]));
      renderStats();
      renderFeatured();
      renderChips();
      renderGrid();
      renderAudience();
      route();
    })
    .catch(() => {
      $('#grid').innerHTML = '<li class="empty">작업 목록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</li>';
    });
})();
