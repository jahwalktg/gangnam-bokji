/* 강남 복지 찾기. 위드캔 시설 찾기의 틀에 동네 지도·통합돌봄·제도 찾기 잇기·종사자 칸을 더했다. 주소 #w=elder&n=day&d=수서동 으로 화면이 정해진다 */
(() => {
  const D = window.DATA, M = window.MAP, C = D.care, app = document.getElementById('app'), bar = document.getElementById('pick');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const by = Object.fromEntries(D.list.map(f => [f.id, f])), FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeLbEHToGS4f1OqD_MUcwBTR7lm_tWQ6YiQonG1BaHVspLeZQ/viewform';
  let picked = []; try { picked = JSON.parse(sessionStorage.pick || '[]').filter(i => by[i]); } catch {}
  let more = 0, keepY = false;
  document.title = D.title; document.querySelector('[data-title]').textContent = D.title;
  const go = o => '#' + Object.entries(o).filter(e => e[1]).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  const toast = t => { const e = document.getElementById('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };
  const tel = t => 'tel:' + t.replace(/\D/g, '');
  const map = f => 'https://map.naver.com/p/search/' + encodeURIComponent((/^(경기|강원)/.test(f.a) ? '' : '서울 강남구 ') + (f.a.replace(/\(.*?\)/g, '').match(/^.*?(?:로|길)\s*\d+(?:-\d+)?/) || [f.a])[0]);
  const LAW = 'https://jahwalktg.github.io/bokjiro-search/';
  const lawUrl = o => LAW + '#' + Object.entries({ sido: '서울특별시', sgg: '강남구', ...o }).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  const law = w => `<div class="box np"><b>받을 수 있는 제도도 함께 보세요</b><p>나라·서울시·강남구의 제도 가운데 ${esc(w.name)}에게 맞을 만한 것을 미리 골라서 엽니다.</p><div class="acts"><a class="btn" href="${lawUrl(w.law)}" target="_blank" rel="noopener">복지제도 찾기 열기</a></div></div>`;
  const dongTel = d => '02-3423-' + C.tel[d], isDesk = f => C.desk.includes(f.n);
  const memo = f => [f.n + ' — ' + D.svc[f.s][0], f.t && '전화 ' + f.t, f.a && '주소 ' + f.a, isDesk(f) && '통합돌봄 안내창구', f.h && '이용 시간 ' + f.h, f.area, f.hide && '위치는 공개하지 않는 시설', f.check && '※ 확인 필요: ' + f.check].filter(Boolean).join('\n');

  const card = f => {
    const v = D.svc[f.s], on = picked.includes(f.id);
    return `<li class="fc" id="f-${f.id}"><div class="hd"><div><span class="kind">${esc(v[0])}${f.d ? ' · ' + esc(f.d) : ''}${isDesk(f) ? ' · 통합돌봄 안내창구' : ''}</span><h3>${esc(f.n)}</h3></div><button class="btn s np ${on ? 'on' : ''}" data-pick="${f.id}" aria-pressed="${on}">${on ? '담음 ✓' : '담기'}</button></div><p>${esc(v[1])}</p>
    ${f.hide ? `<p class="note">사는 분들의 생활을 지키려고 주소를 싣지 않습니다. 들어갈 수 있는지는 전화로 물어보세요.</p>${f.t ? `<dl><dt>전화</dt><dd><b>${esc(f.t)}</b></dd></dl><div class="acts np"><a class="btn" href="${tel(f.t)}">전화하기</a></div>` : ''}<p class="srcs">${D.date}에 <a href="${D.src[1]}" target="_blank" rel="noopener">${D.src[0]}</a>에서 확인</p>` : `<dl>
      ${f.t ? `<dt>전화</dt><dd><b>${esc(f.t)}</b></dd>` : ''}${f.a ? `<dt>주소</dt><dd>${esc(f.a)}${f.way ? ` · ${esc(f.way)}` : ''}</dd>` : ''}${f.h ? `<dt>시간</dt><dd>${esc(f.h)}</dd>` : ''}${f.area ? `<dt>참고</dt><dd>${esc(f.area)}</dd>` : ''}</dl>
    ${f.check ? `<p class="note"><b>확인 필요</b> ${esc(f.check)}</p>` : ''}${Ieum.badge(f.n)}
    <div class="acts np">${f.t ? `<a class="btn p" href="${tel(f.t)}">전화하기</a>` : ''}${f.a ? `<a class="btn" href="${map(f)}" target="_blank" rel="noopener">지도 보기</a>` : ''}${f.w ? `<a class="btn" href="${esc(f.w)}" target="_blank" rel="noopener">누리집</a>` : ''}<button class="btn" data-copy="${f.id}">내용 복사</button></div>
    <p class="srcs">${D.date}에 <a href="${D.src[1]}" target="_blank" rel="noopener">${D.src[0]}</a>에서 확인 · <a class="np" href="${FORM}" target="_blank" rel="noopener">틀린 곳 알려 주기</a></p>`}</li>`;
  };
  const cards = l => { const s = l.slice(0, 4 + more * 15); return `<ul class="list">${s.map(card).join('')}</ul>${l.length > s.length ? `<button class="btn np" data-more>더 보기(남은 ${l.length - s.length}곳)</button>` : ''}`; };
  const urgent = `<div class="urgent"><b>지금 위험하면 112에 먼저 전화하세요.</b> 확실하지 않아도 됩니다.<br><a class="btn" href="tel:112">112 전화하기</a></div>`;
  const tips = `<div class="box"><b>전화하실 때</b><ul><li>「어느 동네에 사시는 몇 살 ○○이 이용할 수 있나요?」라고 먼저 물어보세요. 사는 곳이나 나이에 따라 이용이 정해지는 시설이 많습니다.</li><li>자리가 있는지, 비용이 드는지, 무엇을 가져가야 하는지도 함께 물어보세요.</li><li>이름이나 자세한 사정은 시설에서 물을 때 말씀하시면 됩니다.</li></ul></div>`;
  const elsewhere = `<div class="box"><b>여기에 맞는 곳이 없다면</b><p>가까운 동 주민센터나 보건복지상담센터 <a href="tel:129">129</a>에 물어보세요. 제도는 <a href="${lawUrl({})}" target="_blank" rel="noopener">복지제도 찾기</a>에서 볼 수 있습니다.</p></div>`;
  /* 동네 지도: 동 단위로만 보여 준다(건물 위치를 점으로 찍지 않는다) */
  const DS = Object.keys(C.tel), loud = f => !D.quiet.includes(f.s);
  const dmap = (on, cnt, to, near = []) => `<svg class="map np" viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="강남구 행정동 지도">${DS.map(d => { const g = M.d[d], n = cnt(d); return `<a href="${to(d)}" class="${d === on ? 'on' : near.includes(d) ? 'nr' : ''}" aria-label="${d} ${n}곳"><path d="${g.p}"/><text x="${g.x}" y="${g.y + (g.r > 21 ? 0 : 7)}">${d.replace('동', '')}</text>${g.r > 21 ? `<text class="c" x="${g.x}" y="${g.y + 20}">${n}곳</text>` : ''}</a>`; }).join('')}</svg>`;
  const dsel = (on, label) => `<label class="lb" for="dsel">${label}</label><select class="field np" id="dsel" data-dsel><option value="">동을 골라 주세요</option>${DS.map(d => `<option ${d === on ? 'selected' : ''}>${d}</option>`).join('')}</select>`;
  const careCall = d => `<div class="call"><b>${d} 통합돌봄 담당</b><br><strong>${dongTel(d)}</strong>${C.more[d] ? ` · ${C.more[d]}` : ''}<div class="acts np"><a class="btn p" href="${tel(dongTel(d))}">전화하기</a><a class="btn" href="https://map.naver.com/p/search/${encodeURIComponent('강남구 ' + d + ' 주민센터')}" target="_blank" rel="noopener">동 주민센터 찾아가기</a></div></div>`;
  const row = f => `<tr><td><a href="${go({ f: f.id })}"><b>${esc(f.n)}</b></a></td><td class="t">${f.t ? `<a href="${tel(f.t)}">${esc(f.t)}</a>` : '확인 필요'}</td><td>${f.hide ? '싣지 않음' : esc(f.a || '확인 필요')}</td></tr>`;
  const table = l => `<table class="tb"><thead><tr><th style="width:34%">이름</th><th style="width:18%">전화</th><th>주소</th></tr></thead><tbody>${l.map(row).join('')}</tbody></table>`;

  /* 말로 찾기: 조사·어미를 떼고 시설 이름·지역·찾는 말에 견준다. 밖으로 보내지 않는다 */
  const STOP = /^(있는|있나요|있어요|있을까|싶어요|싶은|싶어|찾아|찾아줘|찾기|어디|어디서|곳|곳이|좀|수|할|하고|하는|주세요|알려|필요해요|필요한|필요|우리|제가|저는|분|분이|계신|시설|강남|강남구|받을|갈|다닐|맡길)$/;
  const stem = t => t.replace(/(에서|으로|이나|에게|께서|한테|까지|부터|은|는|이|가|을|를|의|에|도|로|와|과|요)$/, '');
  /* 돌려 말한 것 → 찾는 말. [이런 글이 있으면, 더할 말] */
  const SAY = [[/(아이|아동|애가|애를|옆집|이웃).*(맞는|맞고|맞아|때리|때려|멍이|굶|방치|울음)/, '학대'], [/생활비|돈이|월세|굶|끼니|공과금|실직/, '생계'], [/일하|일을|일거리|돈 벌/, '일자리'], [/외롭|혼자 사|고독/, '외로움'], [/부모님|어머니|아버지|할머니|할아버지/, '어르신']];
  const danger = q => /학대|폭력|폭행|방임/.test(q) || SAY[0][0].test(q);
  const search = q => {
    const ts = q.replace(/[^가-힣A-Za-z0-9\s]/g, ' ').split(/\s+/).filter(t => t && !STOP.test(t)).map(t => { const s = stem(t); return s.length > 1 ? s : t; }).filter(t => t.length > 1 && !STOP.test(t));
    SAY.forEach(([re, t]) => { if (re.test(q) && !ts.includes(t)) ts.push(t); });
    /* 흔한 말(어르신·돌봄)보다 드문 말(한국어·일자리)을 더 크게 친다 */
    const has = (v, t) => v[2].split(' ').includes(t) ? 1 : v[2].split(' ').some(w => w.includes(t) || (w.length > 1 && t.includes(w))) ? .5 : 0;
    const rare = Object.fromEntries(ts.map(t => [t, Math.min(1, 2.5 / (Object.values(D.svc).filter(v => has(v, t)).length || 1))]));
    let l = SAY[0][0].test(q) ? [] : D.list.map(f => { const v = D.svc[f.s], where = f.d || ''; let p = 0, at = 0;
      ts.forEach(t => { if (f.n.replace(/\s/g, '').includes(t)) p += 3 * rare[t]; if (where && t.length > 1 && where.replace(/\d|본/g, '').includes(t.replace(/\d|본/g, '')) && (!/\d|본/.test(t) || where.includes(t))) { p += 4; at = 1; } p += 5 * has(v, t) * rare[t]; if (v[0].includes(t)) p += 2 * rare[t]; });
      return [p, f, at]; }).filter(x => x[0] > 1).sort((a, b) => b[0] - a[0] || D.quiet.includes(a[1].s) - D.quiet.includes(b[1].s));
    if (l.some(x => x[2] && x[0] > 4)) l = l.filter(x => x[2]);
    return { ts, l: l.filter(x => x[0] >= l[0][0] * .72) };
  };
  const box = (q = '') => `<form class="find np" role="search"><label class="skip" for="q">말로 찾기</label><input id="q" name="q" value="${esc(q)}" placeholder="예: 치매 어르신 낮 돌봄" autocomplete="off" enterkeyhint="search"><button class="btn p">찾기</button></form><p class="eg np">이렇게 적어도 됩니다 ${['치매 어르신 낮 돌봄', '수서동 방학 돌봄', '장애인 일자리', '한국어 배움'].map(t => `<button data-q="${t}">${t}</button>`).join('')}</p>`;

  const V = {
    home: () => `<h1>누구를 위해 찾으세요?</h1><p class="lead">두 번 누르면 강남구 안에서 맞는 곳과 전화번호가 나옵니다. 로그인도, 적어 낼 것도 없습니다.</p>
      <div class="two"><div><div class="big">${D.who.map(w => `<a href="${go({ w: w.id })}"><b>${esc(w.name)}</b><span>${esc(w.hint)}</span></a>`).join('')}</div><h2>말로 찾기</h2>${box()}</div>
      <div><h2 style="margin-top:0">우리 동네로 찾기</h2>${dmap('', d => D.list.filter(f => f.d === d && loud(f)).length, d => go({ d }))}<p class="srcs np">동을 누르면 그 동의 시설이 나옵니다. <span class="wide">숫자에는 어린이집·경로당·방문요양을 넣지 않았습니다.</span></p></div></div>
      <div class="banner np"><p><b>집에서 지내며 돌봄을 받고 싶으세요?</b><br>강남구 통합돌봄은 동 주민센터 한 곳에서 신청합니다.</p><a class="btn" href="#care">통합돌봄 보기</a></div>`,
    dongs: () => `<h1>어느 동을 볼까요?</h1>${dsel('', '동 이름으로 고르기')}${dmap('', d => D.list.filter(f => f.d === d && loud(f)).length, d => go({ d }))}<p class="srcs">숫자에는 수가 많은 어린이집·경로당·방문요양을 넣지 않았습니다. 사람이 사는 집은 지도에 넣지 않습니다.</p>`,
    dong: d => { const l = D.list.filter(f => f.d === d), a = l.filter(loud), g = M.d[d].near; return `<div class="path"><a class="btn s" href="#dongs">← 다른 동 고르기</a></div><h1>${d}에 ${a.length}곳이 있습니다</h1>
      <div class="two"><div>${careCall(d)}<p><b>붙어 있는 동</b></p><div class="chips np">${g.map(x => `<a class="btn s" href="${go({ d: x })}">${x}</a>`).join('')}</div></div>${dmap(d, x => D.list.filter(f => f.d === x && loud(f)).length, x => go({ d: x }), g)}</div>
      ${Object.keys(D.svc).filter(s => a.some(f => f.s === s)).map(s => `<h2 class="grp">${esc(D.svc[s][0])}</h2>${table(a.filter(f => f.s === s))}`).join('')}
      ${D.quiet.map(s => { const q = l.filter(f => f.s === s); return q.length ? `<details class="more"><summary>${esc(D.svc[s][0])} ${q.length}곳 펼치기</summary>${table(q)}</details>` : ''; }).join('')}<button class="btn np" data-print>이 동 인쇄하기</button>`; },
    care: (w, d) => { const x = C.when.find(v => v[0] === w), l = x ? x[2] : Object.keys(C.item); return `<h1>강남구 통합돌봄</h1><p class="lead">병원이나 시설에 가지 않고, 살던 집에서 의료·요양·생활 도움을 함께 받도록 돕습니다. 신청은 한 번만 하면 됩니다.</p>
      <div class="box"><b>누가 신청하나요?</b><ul><li>돌봄이 필요한 <b>65세 이상</b> 어르신</li><li>65세 미만의 <b>심한 지체·뇌병변 장애인</b></li></ul><p>소득과 상관없이 신청할 수 있습니다. 서비스마다 본인이 내는 돈이 있을 수 있습니다. 대상인지는 이 도구가 아니라 조사로 정합니다.</p></div>
      <h2>어디에 전화하나요?</h2>${dsel(d, '어르신이나 장애인이 사는 동')}${d ? careCall(d) : `<p class="srcs">동을 모르면 구청 통합돌봄팀 <a href="${tel(C.team)}">${C.team}</a></p>`}
      <h2 id="when">어떤 일이 힘드세요?</h2><div class="chips np">${C.when.map(v => `<a class="btn s ${v === x ? 'on' : ''}" href="${go({ care: v[0], d })}">${v[1]}</a>`).join('')}${x ? `<a class="btn s" href="${go({ care: 'all', d })}">모두 보기</a>` : ''}</div>
      ${w === 'out' ? `<div class="box"><b>65세 이상이고 아직 병원에 계신다면</b><p>병원의 사회복지사나 담당자에게 「강남구 퇴원환자 통합돌봄을 신청하고 싶어요」라고 말씀하세요. 강남구와 협약한 병원은 ${C.hosp.join(', ')}입니다. 다른 병원이거나 병원에서 이어 주기 어려우면 동 주민센터에서 신청합니다.</p><p>문의: 강남구보건소 방문돌봄팀 <a href="tel:0234238745">02-3423-8745</a></p></div>` : ''}
      ${Object.entries(C.field).map(([k, t]) => { const i = l.filter(v => C.item[v][1] === k); return i.length ? `<h2 class="grp">${t}</h2><ul class="list duo">${i.map(v => { const m = C.item[v], f = D.list.find(z => z.n === m[6]); return `<li class="fc"><h3>${m[0]}</h3><p>${m[2]}</p><dl><dt>누구</dt><dd>${m[3]}</dd><dt>어디</dt><dd>${m[4]}${m[5] ? ` · <a href="${tel(m[5])}">${m[5]}</a>` : ''}</dd></dl>${f || D.svc[m[6]] ? `<div class="acts np"><a class="btn" href="${f ? go({ f: f.id }) : go({ w: 'elder', n: m[6] })}">${f ? '이 기관 보기' : '강남구 안에서 찾기'}</a></div>` : ''}</li>`; }).join('')}</ul>` : ''; }).join('')}
      <h2>신청하면 이렇게 이어집니다</h2><ol class="steps"><li>동 주민센터에서 상담·신청</li><li>얼마나 돌봄이 필요한지 조사</li><li>그분에게 맞춘 계획 세우기</li><li>서비스 시작</li><li>잘 맞는지 다시 살피기</li></ol>
      <div class="box"><b>기관 담당자라면</b><ul><li>본인이 동의하면 <b>재가노인복지시설·장기요양기관·의료기관 같은 기관의 담당자도 신청</b>할 수 있습니다.</li><li>신청하기 전에 <a href="${C.src.check}" target="_blank" rel="noopener">사전조사지</a>를 먼저 보시면 상담이 쉬워집니다.</li><li>조사에서 해당되지 않는다고 나오면 석 달 뒤에 다시 신청할 수 있습니다. 상태가 뚜렷이 바뀌면 더 일찍도 됩니다.</li></ul></div>
      <details class="box"><summary>가까운 안내창구 ${C.desk.length}곳</summary><p>통합돌봄을 안내하고 동 주민센터로 이어 주는 기관입니다.</p>${table(D.list.filter(isDesk))}</details>
      ${law({ name: '돌봄이 필요한 분', law: { life: '노년', theme: '보호·돌봄,신체건강,생활지원,주거' } })}
      <p class="srcs">${D.date}에 <a href="${C.src.about}" target="_blank" rel="noopener">강남구 통합돌봄</a>, <a href="${C.src.special}" target="_blank" rel="noopener">특화사업 안내</a>, <a href="${C.src.desk}" target="_blank" rel="noopener">전담창구</a>에서 확인. 사업은 해마다 바뀔 수 있고, 예산에 따라 일찍 끝날 수 있습니다.</p>`; },
    need: w => `<div class="path"><a class="btn s" href="#">← 처음으로</a><b>${esc(w.name)}</b></div><h1>무엇이 필요하세요?</h1><p class="lead">가장 가까운 것 하나를 눌러 주세요. 잘못 눌러도 다시 고르면 됩니다.</p>
      <div class="big need">${w.need.map(([s, t]) => s === 'care' ? `<a href="#care"><b>${esc(t)}</b><span>강남구 통합돌봄</span></a>` : `<a href="${go({ w: w.id, n: s })}"><b>${esc(t)}</b><span>${esc(D.svc[s][0])} ${D.list.filter(f => f.s === s).length}곳</span></a>`).join('')}</div>${law(w)}`,
    res: (w, s, r) => {
      const l = D.list.filter(f => f.s === s), n = d => l.filter(f => f.d === d).length, hit = r ? l.filter(f => f.d === r) : l, name = (w.need.find(v => v[0] === s) || [0, D.svc[s][0]])[1], near = r ? M.d[r].near.filter(n) : [], to = d => go({ w: w.id, n: s, d });
      return `<div class="path"><a class="btn s" href="${go({ w: w.id })}">← 다시 고르기</a><b>${esc(w.name)}</b> › <b>${esc(name)}</b></div><h1>${r ? r + (hit.length ? '에 ' : '에는 ') : ''}${hit.length ? hit.length + '곳이 있습니다' : '없습니다'}</h1>${s === 'safe' ? urgent : ''}
      ${DS.filter(n).length > 1 ? `<details class="box np" ${r || l.length > 6 ? 'open' : ''}><summary>동네로 좁히기</summary><div class="two"><div>${dsel(r, '사는 동')}${r ? `<p><a href="${go({ w: w.id, n: s })}">모든 동 보기</a></p>` : ''}${near.length ? `<p><b>붙어 있는 동에도 있습니다</b></p><div class="chips">${near.map(d => `<a class="btn s" href="${to(d)}">${d} ${n(d)}곳</a>`).join('')}</div>` : ''}</div>${dmap(r, n, to, near)}</div></details>` : ''}
      ${hit.length ? cards(hit) : `<p class="note">${r}에는 없습니다. ${near.length ? '붙어 있는 동을 눌러 보세요.' : '「모든 동 보기」를 눌러 보세요.'}</p>`}${tips}${law(w)}${elsewhere}`;
    },
    find: q => { const { ts, l } = search(q); return `<div class="path"><a class="btn s" href="#">← 처음으로</a></div><h1>${l.length ? `${l.length}곳을 찾았습니다` : SAY[0][0].test(q) ? '112에 먼저 전화하세요' : '맞는 곳을 찾지 못했습니다'}</h1>${box(q)}${ts.length ? `<p class="lead">「${ts.map(esc).join(' · ')}」로 찾았습니다. 잘 맞는 것부터 보입니다.</p>` : ''}${danger(q) ? urgent : ''}${l.length ? cards(l.map(x => x[1])) : SAY[0][0].test(q) ? '<p>신고하면 강남구청과 아동보호전문기관이 함께 살펴봅니다. 이 도구에는 그 기관이 실려 있지 않습니다.</p>' : '<p class="note">낱말을 짧게 바꿔 보세요. 예: 「치매」, 「방학」, 「일자리」, 「수서동」</p>'}${l.length ? tips : ''}${elsewhere}`; },
    all: l => `<h1>담아 둔 ${l.length}곳</h1><p class="lead">${D.date} 확인</p><button class="btn np" data-print>인쇄하기</button>${Object.keys(D.svc).filter(s => l.some(f => f.s === s)).map(s => `<h2 class="grp">${esc(D.svc[s][0])}</h2>${table(l.filter(f => f.s === s))}`).join('')}<p class="srcs">시설 목록: ${D.src[0]} · 공식 안내가 아니라 공개 자료를 모은 것입니다.</p>`,
    how: () => `<h1>쓰는 법</h1><div class="box"><ol><li><b>누구를 위해</b> 찾는지 누릅니다.</li><li><b>무엇이 필요한지</b> 누르면 시설이 나옵니다.</li><li><b>전화하기</b>를 누르면 폰에서 바로 전화가 걸립니다. PC에서는 번호를 보고 거시면 됩니다.</li></ol><p>눌러서 고르기 어려우면 첫 화면의 「말로 찾기」에 적거나 동네 지도에서 동을 눌러 보세요.</p></div>
      ${Demo.box()}
      <div class="box"><b>다른 시설에 연계할 때(직원용)</b><ul><li><b>내용 복사</b>: 시설 이름·전화·주소가 복사됩니다. 카톡이나 상담 기록에 붙여 넣으세요.</li><li><b>담기</b>: 여러 곳을 담으면 화면 아래에서 한꺼번에 복사하거나 인쇄해 드릴 수 있습니다. 창을 닫으면 지워집니다.</li></ul></div>
      <div class="box"><b>잘 안 될 때</b><ul><li><b>전화번호가 안 맞아요</b> — 카드 아래 「틀린 곳 알려 주기」로 알려 주세요. 급하면 다산콜센터 <a href="tel:120">120</a>에 물어보세요.</li><li><b>「확인 필요」가 뭔가요</b> — 자료마다 내용이 다르거나 오래된 곳입니다. 가시기 전에 꼭 전화해 보세요.</li><li><b>왜 주소가 없는 곳이 있나요</b> — 사람이 사는 집과 피해 상담 기관은 주소를 싣지 않고 전화만 안내합니다.</li><li><b>동이 강남구 목록과 달라요</b> — 주소와 동이 어긋난 곳은 지도와 견주어 고쳤습니다. 틀린 곳이 있으면 알려 주세요.</li><li><b>복사가 안 돼요</b> — 글을 길게 눌러(PC는 마우스로 끌어) 직접 복사해 주세요.</li></ul></div>
      <div class="box"><b>이 도구가 하는 일과 안 하는 일</b><ul><li>찾은 말과 누른 것은 저장하거나 보내지 않습니다.</li><li>이용할 수 있는지 판정하지 않습니다. 이용 조건과 자리는 시설이 정합니다.</li><li>연락처는 ${D.date}에 공개된 자료로 확인했습니다. 그 뒤 바뀌었을 수 있습니다.</li></ul></div>`,
    one: f => `<div class="path"><a class="btn s" href="${f.d ? go({ d: f.d }) : '#'}">← ${f.d ? f.d + ' 보기' : '처음으로'}</a></div>${f.s === 'safe' ? urgent : ''}<ul class="list">${card(f)}</ul>${tips}`
  };
  const bars = () => { bar.hidden = !picked.length; bar.innerHTML = picked.length ? `<b>담은 시설 ${picked.length}곳</b><button class="btn s p" data-copyall>모두 복사</button><a class="btn s" href="#picked">모아 보기·인쇄</a><button class="btn s" data-clear>비우기</button>` : ''; try { sessionStorage.pick = JSON.stringify(picked); } catch {} };
  const draw = keep => {
    const h = location.hash.slice(1), p = new URLSearchParams(h), w = D.who.find(x => x.id === p.get('w')), y = scrollY; let id = 'home', html;
    app.onclick = app.onsubmit = null; const d = C.tel[p.get('d')] && p.get('d');
    if (h === 'desk') html = Ieum.view(), id = 'desk'; else if (h === 'dongs') html = V.dongs(), id = 'dongs'; else if (h === 'care' || p.has('care')) html = V.care(p.get('care'), d), id = 'care'; else if (h === 'how') html = V.how(), id = 'how'; else if (h === 'picked' && picked.length) html = V.all(picked.map(i => by[i]));
    else if (p.get('f') && by[p.get('f')]) html = V.one(by[p.get('f')]); else if (p.get('q')) html = V.find(p.get('q'));
    else if (w && D.svc[p.get('n')]) html = V.res(w, p.get('n'), d); else if (w) html = V.need(w); else if (d) html = V.dong(d), id = 'dongs'; else html = V.home();
    app.innerHTML = html; bars(); document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === (id === 'home' ? '#' : '#' + id)));
    Demo.start(app); if (id === 'desk') Ieum.bind(app, toast); if (keep) scrollTo(0, y); else { scrollTo(0, 0); if (draw.done) app.focus({ preventScroll: true }); } draw.done = 1;
  };
  const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast('복사가 막혀 있습니다. 글을 직접 끌어 복사해 주세요.'); } };
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.pick) { picked = picked.includes(d.pick) ? picked.filter(i => i !== d.pick) : [...picked, d.pick]; const on = picked.includes(d.pick); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '담음 ✓' : '담기'; bars(); }
    else if (d.copy) copy(memo(by[d.copy]), '복사했습니다. 카톡이나 기록에 붙여 넣으세요.');
    else if ('copyall' in d) copy(picked.map(i => memo(by[i])).join('\n\n'), `${picked.length}곳을 복사했습니다.`);
    else if ('clear' in d) { picked = []; bars(); draw(true); } else if ('more' in d) { more++; draw(true); } else if ('print' in d) print(); else if (d.q) location.hash = go({ q: d.q }); });
  document.querySelector('a.skip').onclick = e => { e.preventDefault(); app.focus(); };
  document.addEventListener('submit', e => { if (!e.target.matches('.find')) return; e.preventDefault(); const q = e.target.q.value.trim(); if (q) location.hash = go({ q }); else toast('찾을 말을 적어 주세요.'); });
  addEventListener('hashchange', () => { more = 0; draw(keepY); keepY = false; }); draw();
  document.addEventListener('change', e => { if (!('dsel' in e.target.dataset)) return; const p = new URLSearchParams(location.hash.slice(1)), o = Object.fromEntries(p), d = e.target.value; if (location.hash === '#dongs') { if (d) location.hash = go({ d }); return; } delete o.dongs; keepY = true; location.hash = go({ ...o, care: 'care' in o ? o.care || 'all' : undefined, d }); });
  document.addEventListener('click', e => { if (e.target.closest('.chips a, details .map a')) keepY = true; });
})();
