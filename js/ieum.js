/* 종사자 칸(옛 이음도구의 기능). 지금은 연습용 — 이 브라우저에만 남는다. 실제로 쓸 때는 load/save 두 곳을 서버로 바꾼다 */
window.Ieum = (() => {
  const KEY = 'gnIeum', esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }, kr = d => d ? `${+d.slice(5, 7)}월 ${+d.slice(8)}일` : '';
  const KIND = { ask: ['아는 곳 있나요?', '찾는 곳을 한 줄로 물어요', '예: 저녁 8시까지 어르신을 돌봐 주는 곳이 있을까요?', 14], share: ['나눠요·빌려주세요', '물품, 공간, 차량, 강사', '예: 접이식 의자 30개를 빌려 드립니다. 직접 가져가셔야 합니다.', 30], news: ['알려요', '교육, 행사, 프로그램 자리', '예: 어르신 스마트폰 교실에 자리가 5개 남았습니다.', 30] };
  const first = () => ({ me: '', org: {}, seq: 4, post: [
    { id: 1, k: 'ask', org: '가상 복지관', t: '휠체어를 실을 수 있는 차를 하루 빌릴 곳이 있을까요?', tel: '02-000-0000', end: day(9), know: ['가상 나눔센터'] },
    { id: 2, k: 'share', org: '가상 나눔센터', t: '겨울 이불 12채를 나눕니다. 이번 주 안에 가져가실 수 있는 기관이면 좋겠습니다.', tel: '02-000-0000', end: day(5), know: [] },
    { id: 3, k: 'news', org: '가상 돌봄센터', t: '종사자 대상 낙상 예방 교육에 자리가 8개 남았습니다.', tel: '02-000-0000', end: day(16), know: [] }] });
  const load = () => { try { return JSON.parse(localStorage[KEY]); } catch { return null; } };
  let S = load() || first(), kind = '', show = 'all', edit = 0;
  const save = () => { try { localStorage[KEY] = JSON.stringify(S); } catch {} };
  // 이용자 정보 모양 걸러 내기 — 옛 이음도구와 같은 규칙
  const pii = t => /\d{6}\s*-?\s*[1-4]\d{6}/.test(t) ? '주민등록번호처럼 보이는 숫자가 있습니다. 이용자 정보는 적지 말아 주세요.' : /01[016789][\s.-]*\d{3,4}[\s.-]*\d{4}/.test(t) ? '휴대전화 번호처럼 보입니다. 기관 대표 전화를 적어 주세요.' : /\d{11,}/.test(t.replace(/[-\s]/g, '')) ? '계좌번호처럼 긴 숫자가 있습니다. 빼고 적어 주세요.' : '';
  const info = n => S.org[n] || {};
  const badge = n => { const o = info(n); return (o.line ? `<p class="note" style="background:var(--soft)"><b>이럴 때 연락 주세요</b> ${esc(o.line)}</p>` : '') + (o.ok ? `<p><span class="tag">${kr(o.ok)}에 기관이 확인 · 연습</span></p>` : ''); };
  const orgs = () => window.DATA.list.filter(f => !f.hide && f.s !== 'gyeong');
  const mine = () => { const f = orgs().find(x => x.n === S.me), o = info(S.me);
    if (!f) return `<div class="box"><b>우리 기관 고르기</b><p>실제로 쓸 때는 기관마다 전용 주소를 드립니다. 그 주소로 들어오면 고르지 않아도 되고, 비밀번호도 없습니다.</p><form data-me><label class="lb" for="me">기관 이름</label><input class="field" id="me" name="me" list="orgs" placeholder="예: 강남지역자활센터" autocomplete="off"><datalist id="orgs">${orgs().map(x => `<option value="${esc(x.n)}">`).join('')}</datalist><div class="acts"><button class="btn p">이 기관으로 연습하기</button></div></form></div>`;
    return `<div class="box"><div class="path"><span class="kind">우리 기관</span><button class="btn s" data-i="out">다른 기관 고르기</button></div><h3>${esc(f.n)}</h3><p>${f.t ? '전화 ' + esc(f.t) : '전화번호 확인 필요'}${f.a ? ' · ' + esc(f.a) : ''}</p>${o.ok ? `<p><span class="tag">${kr(o.ok)}에 확인했습니다</span> 다음 확인은 여섯 달 뒤입니다.</p>` : '<p><b>전화번호와 주소가 맞나요?</b></p>'}
      <div class="acts">${o.ok ? '' : '<button class="btn p" data-i="ok">맞아요</button>'}<a class="btn" href="https://docs.google.com/forms/d/e/1FAIpQLSeLbEHToGS4f1OqD_MUcwBTR7lm_tWQ6YiQonG1BaHVspLeZQ/viewform" target="_blank" rel="noopener">틀린 곳이 있어요</a></div>
      <details class="more" ${o.line ? 'open' : ''}><summary>이럴 때 연락 주세요 — 한 줄 적기(안 적어도 됩니다)</summary><form data-line><label class="lb" for="line">다른 기관이 어떤 때 전화하면 좋을까요?</label><input class="field" id="line" name="line" maxlength="80" value="${esc(o.line)}" placeholder="예: 혼자 사는 어르신의 식사가 걱정될 때"><div class="acts"><button class="btn">적어 두기</button></div></form></details></div>`; };
  const write = () => { if (!S.me) return ''; const f = orgs().find(x => x.n === S.me), p = S.post.find(x => x.id === edit) || {}, k = p.k || kind;
    return `<h2>다른 기관에 한 줄 올리기</h2><div class="big">${Object.entries(KIND).map(([i, v]) => `<a href="#desk" role="button" data-kind="${i}" ${k === i ? 'style="border-color:var(--main);background:var(--soft)"' : ''}><b>${v[0]}</b><span>${v[1]}</span></a>`).join('')}</div>
      ${k ? `<form class="box" data-write><label class="lb" for="wt">${KIND[k][0]} — 한두 줄이면 됩니다</label><textarea class="field" id="wt" name="t" rows="2" maxlength="200" placeholder="${KIND[k][2]}">${esc(p.t)}</textarea><p class="srcs">이용하시는 분의 이름, 사정, 연락처는 적지 말아 주세요.</p><label class="lb" for="wl">연락받을 전화</label><input class="field" id="wl" name="tel" value="${esc(p.tel || f?.t)}" inputmode="tel" placeholder="기관 대표 전화"><label class="lb" for="we">언제까지 보일까요?</label><input class="field" id="we" name="end" type="date" min="${day(0)}" value="${p.end || day(KIND[k][3])}"><p class="srcs">이 날이 지나면 저절로 내려갑니다.</p><div class="acts"><button class="btn p">${p.id ? '고치기' : '올리기'}</button><button type="button" class="btn" data-i="cancel">그만두기</button></div></form>` : ''}`; };
  const board = () => { const l = S.post.filter(p => !p.off && p.end >= day(0) && (show === 'all' || p.k === show)).sort((a, b) => b.id - a.id);
    return `<h2>지금 올라온 글</h2><div class="tabs">${[['all', '모두'], ...Object.entries(KIND).map(([i, v]) => [i, v[0]])].map(([i, t]) => `<button class="btn s ${show === i ? 'on' : ''}" aria-pressed="${show === i}" data-show="${i}">${t}</button>`).join('')}</div><ul class="list">${l.map(p => { const my = p.org === S.me, fake = /^가상/.test(p.org), kn = p.know.includes(S.me); return `<li class="fc post"><span class="kind">${KIND[p.k][0]}</span> ${fake ? '<span class="tag old">보기 글</span>' : ''}<p><b>${esc(p.t)}</b></p><p>${esc(p.org)} · ${esc(p.tel || '전화번호 없음')} · ${kr(p.end)}까지</p>${p.know.length ? `<p><span class="tag">알고 있는 곳: ${p.know.map(esc).join(', ')}</span></p>` : ''}
      <div class="acts">${my ? `<button class="btn" data-ed="${p.id}">고치기</button><button class="btn" data-off="${p.id}">해결됐어요 · 내리기</button>` : `${p.k === 'ask' && S.me ? `<button class="btn ${kn ? 'on' : 'p'}" aria-pressed="${kn}" data-know="${p.id}">${kn ? '알린 것 취소' : '저희가 알아요'}</button>` : ''}${p.tel && !fake ? `<a class="btn" href="tel:${p.tel.replace(/\D/g, '')}">전화하기</a>` : ''}`}</div></li>`; }).join('') || '<li class="note">지금은 올라온 글이 없습니다.</li>'}</ul>`; };
  const view = () => `<h1>종사자 칸</h1><p class="lead">강남의 사회복지시설끼리 짧게 묻고, 나누고, 알립니다. 자세한 이야기는 전화로 하시면 됩니다.</p><div class="try"><b>지금은 연습용입니다.</b> 여기서 누르고 적은 것은 이 브라우저에만 남고 다른 기관에는 보이지 않습니다. <button class="btn s" data-i="reset">연습한 것 모두 지우기</button></div>${mine()}${write()}${board()}
    <div class="box"><b>담당자가 할 일은 이만큼입니다</b><ul><li><b>꼭 할 일</b> — 여섯 달에 한 번 「맞아요」 누르기</li><li><b>하고 싶을 때만</b> — 한 줄 적기, 묻기, 나누기, 알리기</li><li><b>안 해도 되는 일</b> — 회원가입, 비밀번호 외우기, 오래된 글 지우기</li></ul><p>아무것도 안 하셔도 공개된 자료로 만든 기관 카드는 그대로 보입니다.</p></div>`;
  const bind = (root, toast) => { const re = m => { save(); root.innerHTML = view(); if (m) toast(m); };
    root.onclick = e => { const b = e.target.closest('[data-i],[data-kind],[data-show],[data-know],[data-ed],[data-off]'); if (!b) return; const d = b.dataset, p = S.post.find(x => x.id === +(d.know || d.ed || d.off)); if (d.kind) e.preventDefault();
      if (d.kind) { kind = d.kind; edit = 0; re(); root.querySelector('#wt').focus(); } else if (d.show) { show = d.show; re(); }
      else if (d.know) { p.know = p.know.includes(S.me) ? p.know.filter(x => x !== S.me) : [...p.know, S.me]; re(p.know.includes(S.me) ? '기관 이름을 알렸습니다.' : '취소했습니다.'); }
      else if (d.ed) { edit = p.id; re(); root.querySelector('#wt').focus(); } else if (d.off) { p.off = 1; if (edit === p.id) edit = 0; re('글을 내렸습니다.'); }
      else if (d.i === 'ok') { S.org[S.me] = { ...info(S.me), ok: day(0) }; re('확인했습니다. 고맙습니다.'); } else if (d.i === 'out') { S.me = ''; kind = ''; edit = 0; re(); } else if (d.i === 'cancel') { kind = ''; edit = 0; re(); }
      else if (d.i === 'reset') { S = first(); kind = ''; edit = 0; show = 'all'; re('처음으로 되돌렸습니다.'); } };
    root.onsubmit = e => { const f = e.target; if (!f.matches('[data-me],[data-line],[data-write]')) return; e.preventDefault();
      if (f.matches('[data-me]')) { const n = f.me.value.trim(); if (!orgs().some(x => x.n === n)) return toast('목록에서 기관 이름을 골라 주세요.'); S.me = n; return re(); }
      const bad = [...f.elements].filter(x => x.name && x.name !== 'end').map(x => pii(x.value)).find(Boolean); if (bad) return toast(bad);
      if (f.matches('[data-line]')) { S.org[S.me] = { ...info(S.me), line: f.line.value.trim() }; return re('적어 두었습니다. 우리 기관 카드에도 보입니다.'); }
      const v = { t: f.t.value.trim(), tel: f.tel.value.trim(), end: f.end.value }; if (!v.t) return toast('한 줄만 적어 주세요.'); if (!v.end) return toast('언제까지 보일지 골라 주세요.');
      const p = S.post.find(x => x.id === edit); if (p) Object.assign(p, v); else S.post.push({ id: S.seq++, k: kind, org: S.me, know: [], ...v }); edit = 0; kind = ''; show = 'all'; re(p ? '고쳤습니다.' : '올렸습니다. (연습)'); }; };
  return { view, bind, badge, pii };
})();
