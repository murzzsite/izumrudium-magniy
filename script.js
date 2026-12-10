const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/5GU3J95VD5';
const TG_LINK = 'https://t.me/director_izumrudium';
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rub = n => Math.round(n).toLocaleString('ru-RU');

  const top = $('#top');
  const onTop = () => top.classList.toggle('is-on', scrollY > 20);
  addEventListener('scroll', onTop, { passive: true }); onTop();

  // баночка и грани следуют за курсором
  safe(() => {
    const stage = $('#stage'), jar = $('#jar'), g = $('.facets__g');
    if (reduce || !matchMedia('(pointer:fine)').matches || !window.Motion) return;
    const { S, step, rest, run } = window.Motion;
    const x = S(0, [90, 14]), y = S(0, [90, 14]);
    const job = {
      frame: dt => { step(x, dt); step(y, dt); },
      render: () => {
        jar.style.transform = `rotateY(${x.x * 16}deg) rotateX(${-y.x * 8}deg) translate3d(${x.x * 14}px,${y.x * 10}px,0)`;
        g.style.transform = `translate(${-x.x * 22}px,${-y.x * 16}px) rotate(${x.x * 3}deg)`;
      },
      done: () => rest(x) && rest(y)
    };
    addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(); if (r.bottom < 0) return;
      x.t = clamp((e.clientX - (r.left + r.width / 2)) / innerWidth, -.5, .5) * 2;
      y.t = clamp((e.clientY - (r.top + r.height / 2)) / innerHeight, -.5, .5) * 2;
      run(job);
    }, { passive: true });
  });

  // ===== 60 дней: сетка и прогресс по скроллу (капсулы рисует scene.js) =====
  safe(() => {
    const grid = $('#grid'), sec = $('#days'), n = $('#dN'), r = $('#dR'), note = $('#dNote');
    for (let i = 1; i <= 60; i++) { const li = document.createElement('li'); const s = document.createElement('span'); s.textContent = i; li.append(s); grid.append(li); }
    const cells = [...grid.children];
    let price = 3490;
    const state = window.__days = { p: reduce ? 1 : 0 };
    const text = days => days === 0 ? 'Вот баночка: 120 капсул. Листайте, и они разложатся по дням.'
      : days < 60 ? 'Каждый день приёма это две капсулы.'
      : `60 дней приёма. ${rub(price)} ₽ : 60 = примерно ${Math.round(price / 60)} ₽ в день.`;
    const paint = () => {
      const days = Math.round(clamp((state.p - .12) / .66) * 60);
      cells.forEach((c, i) => c.classList.toggle('on', i < days));
      n.textContent = days; r.textContent = Math.round(price / 60); note.textContent = text(days);
    };
    const upd = () => {
      if (!reduce) { const b = sec.getBoundingClientRect(); state.p = clamp(-b.top / Math.max(1, b.height - innerHeight)); }
      paint();
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    $$('[data-price]').forEach(b => b.addEventListener('click', () => { price = +b.dataset.price; paint(); }));
    document.documentElement.classList.add('no-gl');
    upd();
  });

  // ===== сравнение =====
  safe(() => {
    const p = $('#cP'), c = $('#cN'), d = $('#cD'), out = $('#cOut');
    const our = $('#bOur'), other = $('#bOther'), v = $('#vOther'), l = $('#lOther');
    const HI = 3990 / 60;
    const calc = () => {
      const P = +p.value, N = +c.value, D = +d.value;
      const ok = P > 0 && N > 0 && D > 0 && N >= D;
      const day = ok ? P / (N / D) : 0, max = Math.max(HI, day);
      our.style.setProperty('--w', HI / max);
      other.style.setProperty('--w', ok ? day / max : 0);
      if (!ok) { v.textContent = 'впишите цифры'; l.textContent = 'Ваш вариант'; out.textContent = ''; return; }
      const x = Math.round(day);
      v.textContent = rub(day) + ' ₽/день';
      l.textContent = `Ваш вариант, ${rub(P)} ₽, дней приёма: ${Math.floor(N / D)}`;
      out.textContent = x < 58 ? `По цене дня ваш вариант дешевле: ${x} ₽ против 58-67 ₽. Дальше сравните, что именно и в каком количестве в порции.`
        : x > 67 ? `По цене дня ваш вариант дороже: ${x} ₽ против 58-67 ₽.`
        : `По цене дня разницы почти нет: ${x} ₽ против 58-67 ₽. Сравните состав.`;
    };
    [p, c, d].forEach(i => i.addEventListener('input', calc)); calc();
  });

  // ===== пять граней =====
  safe(() => {
    const svg = $('#cut'), btns = $$('#flist button'), NS = 'http://www.w3.org/2000/svg';
    const pt = (deg, r) => [Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r];
    const faces = btns.map((_, i) => {
      const a = -126 + i * 72, path = document.createElementNS(NS, 'path');
      const P = [pt(a, 62), pt(a, 150), pt(a + 36, 138), pt(a + 72, 150), pt(a + 72, 62)];
      path.setAttribute('d', 'M' + P.map(q => q.map(z => z.toFixed(1)).join(' ')).join('L') + 'Z');
      path.setAttribute('class', 'f'); svg.append(path); return path;
    });
    const core = document.createElementNS(NS, 'path');
    core.setAttribute('d', 'M' + [0, 1, 2, 3, 4].map(i => pt(-126 + i * 72, 56).join(' ')).join('L') + 'Z');
    core.setAttribute('class', 'core');
    const t = document.createElementNS(NS, 'text'); t.textContent = 'B6'; svg.append(core, t);
    let cur = 0, auto = 0;
    const set = i => {
      cur = i;
      btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
      faces.forEach((f, k) => { f.classList.toggle('on', k === i); const [x, y] = pt(-90 + k * 72, k === i ? 10 : 0); f.style.transform = `translate(${x}px,${y}px)`; });
    };
    const stop = () => { clearInterval(auto); auto = 0; };
    [btns, faces].forEach(list => list.forEach((el, k) => ['click', 'pointerenter', 'focus'].forEach(ev => el.addEventListener(ev, () => { stop(); set(k); }))));
    set(0);
    if (!reduce) new IntersectionObserver(e => { stop(); if (e[0].isIntersecting) auto = setInterval(() => set((cur + 1) % 5), 2200); }, { threshold: .4 }).observe(svg);
  });

  // ===== лупа =====
  safe(() => {
    const box = $('#loupe'), img = $('img', box), g = $('.loupe__glass', box), Z = 2.6;
    const move = e => {
      const r = box.getBoundingClientRect(), x = clamp(e.clientX - r.left, 0, r.width), y = clamp(e.clientY - r.top, 0, r.height);
      const w = g.offsetWidth, lift = e.pointerType === 'touch' ? w * .75 : 0;
      g.style.transform = `translate(${x - w / 2}px,${y - w / 2 - lift}px)`;
      g.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      g.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
      g.style.backgroundPosition = `${-(x * Z - w / 2 + 3)}px ${-(y * Z - w / 2 + 3)}px`;
      box.classList.add('on');
    };
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerdown', move);
    ['pointerleave', 'pointercancel'].forEach(ev => box.addEventListener(ev, () => box.classList.remove('on')));
    box.addEventListener('pointerup', e => { if (e.pointerType === 'touch') box.classList.remove('on'); });
  });

  // ===== кто покупает =====
  const WHO = {
    self: ['3 490-3 990 ₽', 'Баночка на 60 дней приёма', ['Напишите, сколько баночек нужно и в какой город.', 'Уточним точную цену и как получить заказ.'], 'Заявка для себя'],
    opt: ['Опт', 'Партии для магазинов и партнёров', ['Укажите объём, город и как часто планируете брать.', 'Оптовые условия назовём в ответ на заявку.', 'Ориентир розницы: 3 490-3 990 ₽ за баночку.'], 'Запросить опт'],
    org: ['Закупки', 'Для компаний и учреждений', ['Напишите объём, сроки поставки и какие документы нужны до закупки.', 'Спросите про срок годности партии.', 'Цену и условия стоит зафиксировать письменно.'], 'Заявка от организации']
  };
  safe(() => {
    const panel = $('#panel'), svc = $('#svc');
    let who = 'self';
    $$('[data-who]').forEach(b => b.addEventListener('click', () => {
      who = b.dataset.who; const [big, h, list, btn] = WHO[who];
      $('#wBig').textContent = big; $('#wH').textContent = h; $('#wBtn').textContent = btn;
      $('#wL').replaceChildren(...list.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
      svc.value = who;
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    }));
    $('#wBtn').addEventListener('click', () => { svc.value = who; });
  });

  // ===== заявка =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button[type="submit"]', form), orig = btn.textContent, msg = $('#msg');
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return;
    msg.textContent = '';
    if (!data.name.trim() || !data.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    const kind = $('#svc').selectedOptions[0].textContent;
    const comment = 'Что нужно: ' + kind + (data.comment.trim() ? '. ' + data.comment.trim() : '');
    const payload = { name: data.name.trim(), contact: data.contact.trim(), phone: data.contact.trim(), service: kind, comment };
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Ответим по указанному контакту.'; form.reset();
    } catch (err) {
      console.warn(err);
      const a = document.createElement('a'); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'отправить в Telegram';
      a.href = TG_LINK + '?text=' + encodeURIComponent('Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + comment);
      msg.replaceChildren('Заявка не ушла автоматически. Можно ', a, ': текст уже готов.');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
