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

  // ===== 60 дней: клетки заполняются неделями, пока сетка едет по экрану =====
  safe(() => {
    const grid = $('#grid'), n = $('#dN');
    for (let i = 1; i <= 60; i++) { const li = document.createElement('li'); const s = document.createElement('span'); s.textContent = i; li.style.setProperty('--c', (i - 1) % 7); li.append(s); grid.append(li); }
    const cells = [...grid.children];
    const upd = () => {
      const p = reduce ? 1 : clamp((innerHeight * .9 - grid.getBoundingClientRect().top) / (innerHeight * .6));
      const days = Math.min(60, Math.ceil(p * 9) * 7);
      cells.forEach((c, i) => c.classList.toggle('on', i < days));
      n.textContent = days;
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    upd();
  });

  // ===== сравнение =====
  safe(() => {
    const p = $('#cP'), c = $('#cN'), d = $('#cD'), out = $('#cOut');
    const our = $('#bOur'), other = $('#bOther'), v = $('#vOther'), l = $('#lOther');
    const HI = 3990 / 60, OUR = Math.round(HI);
    const calc = () => {
      const P = +p.value, N = +c.value, D = +d.value;
      const ok = P > 0 && N > 0 && D > 0 && N >= D;
      const day = ok ? P / (N / D) : 0, max = Math.max(HI, day);
      our.style.setProperty('--w', HI / max);
      other.style.setProperty('--w', ok ? day / max : 0);
      if (!ok) { v.textContent = 'впишите цифры'; l.textContent = 'Ваш вариант'; out.textContent = ''; return; }
      const x = Math.round(day);
      v.textContent = rub(day) + ' ₽/день';
      const sample = P === 1500 && N === 60 && D === 4;
      l.textContent = `${sample ? 'Пример' : 'Ваш вариант'}: ${rub(P)} ₽, дней приёма: ${Math.floor(N / D)}`;
      out.textContent = x < OUR ? `По цене дня этот вариант дешевле: ${x} ₽ против ≈${OUR} ₽. Дальше сравните, что именно и в каком количестве в порции.`
        : x > OUR ? `По цене дня Изумрудиум выгоднее: ≈${OUR} ₽ против ${x} ₽.`
        : `По цене дня разницы почти нет: ${x} ₽ и ≈${OUR} ₽. Сравните состав.`;
    };
    [p, c, d].forEach(i => i.addEventListener('input', calc)); calc();
  });

  // ===== кто покупает =====
  const WHO = {
    self: ['3 990 ₽', 'Баночка на 60 дней приёма', ['≈67 ₽ в день приёма.', 'Доставка по России, обычно 1-14 рабочих дней.', 'При заказе на izumrudium.ru доставка бесплатна от 2 банок.', 'Неоткрытую баночку можно вернуть в течение 14 дней.'], 'Заявка для себя'],
    opt: ['Опт', 'Магазинам и партнёрам', ['Напишите объём, город и как часто планируете брать.', 'В ответ пришлём минимальную партию, вашу наценку и материалы для точки продаж.', 'На продукт есть СГР.', 'Розничная цена: 3 990 ₽ за баночку.'], 'Запросить опт'],
    org: ['Закупки', 'Компаниям и учреждениям', ['Напишите объём, сроки поставки и какие документы нужны.', 'На продукт есть СГР, срок годности 3 года с даты изготовления.', 'Цену и условия фиксируем письменно.'], 'Заявка от организации']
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
