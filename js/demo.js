/* 움직이는 가상 예시(시설 이름·번호는 지어낸 것). 움직임을 줄이는 설정이면 멈춘 그림만 보인다 */
window.Demo = (() => {
  let run = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
  const box = () => `<details class="box np" open><summary>이렇게 씁니다 — 움직이는 예시</summary><div class="demo" data-demo><div class="scr" aria-hidden="true">
    <div class="pg on"><b>누구를 위해 찾으세요?</b><span class="k">아이·청소년</span><span class="k" data-k>어르신</span><span class="k">장애인</span></div>
    <div class="pg"><b>무엇이 필요하세요?</b><span class="k" data-k>일하고 싶어요</span><span class="k">배우고 어울리고 싶어요</span><span class="k">낮 돌봄이 필요해요</span></div>
    <div class="pg"><b>1곳이 있습니다</b><span class="k">햇살시니어클럽(가상)<br><small>어르신 일자리 · ○○구</small></span><span class="k p" data-k>전화하기</span></div><i class="dot"></i></div>
    <div><ol><li class="on">누구를 위해 찾는지 누릅니다</li><li>무엇이 필요한지 누릅니다</li><li>나온 시설에 바로 전화합니다</li></ol><button class="btn s" data-demo-go>${calm ? '한 번 보기' : '멈추기'}</button></div></div></details>`;
  const start = root => { const d = root.querySelector('[data-demo]'), me = ++run; if (!d) return; const pg = [...d.querySelectorAll('.pg')], li = [...d.querySelectorAll('li')], dot = d.querySelector('.dot'), scr = d.querySelector('.scr'), btn = d.querySelector('[data-demo-go]'); let on = !calm;
    const alive = () => me === run && d.isConnected;
    const step = async i => { pg.forEach((p, j) => { p.classList.toggle('on', i === j); p.querySelector('[data-k]').classList.remove('hit'); }); li.forEach((l, j) => l.classList.toggle('on', i === j)); await wait(700);
      const k = pg[i].querySelector('[data-k]'), a = k.getBoundingClientRect(), b = scr.getBoundingClientRect(); dot.style.left = a.left - b.left + a.width * .6 + 'px'; dot.style.top = a.top - b.top + a.height / 2 - 13 + 'px'; await wait(900); dot.classList.add('dn'); k.classList.add('hit'); await wait(250); dot.classList.remove('dn'); await wait(900); };
    const loop = async () => { do { for (let i = 0; i < 3; i++) { if (!alive() || !on) return; await step(i); } } while (alive() && on && !calm); on = false; btn.textContent = '다시 보기'; };
    btn.onclick = () => { if (on) { on = false; btn.textContent = '다시 보기'; } else { on = true; btn.textContent = '멈추기'; loop(); } }; if (on) loop(); };
  return { box, start };
})();
