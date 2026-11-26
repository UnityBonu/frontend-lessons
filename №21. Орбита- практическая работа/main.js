(function () {
    'use strict';

    function q(s, r) { return (r || document).querySelector(s); }
    function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

    /* ---------- меню на телефоне ---------- */
    var toggle = q('.nav-toggle');
    var nav = q('#nav');
    function setMenu(open) {
        nav.setAttribute('data-open', String(open));
        toggle.setAttribute('aria-expanded', String(open));
    }
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            setMenu(nav.getAttribute('data-open') !== 'true');
        });
        qa('a', nav).forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });
    }

    /* ---------- планеты: переключение ---------- */
    var tabs = qa('.tab');
    var panels = qa('.panel');
    var imgs = qa('.window img');
    var win = q('.window');

    function selectPlanet(i, focus) {
        tabs.forEach(function (t, k) {
            var on = k === i;
            t.setAttribute('aria-selected', String(on));
            t.tabIndex = on ? 0 : -1;
        });
        panels.forEach(function (p, k) { p.hidden = k !== i; });
        imgs.forEach(function (im, k) {
            im.classList.toggle('is-active', k === i);
            if (k === i) { im.removeAttribute('aria-hidden'); } else { im.setAttribute('aria-hidden', 'true'); }
        });
        if (win) { win.style.setProperty('--glow', tabs[i].getAttribute('data-glow')); }
        if (focus) { tabs[i].focus(); }
    }

    tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { selectPlanet(i, false); });
        t.addEventListener('keydown', function (e) {
            var n = tabs.length;
            var k = null;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { k = (i + 1) % n; }
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { k = (i + n - 1) % n; }
            else if (e.key === 'Home') { k = 0; }
            else if (e.key === 'End') { k = n - 1; }
            if (k !== null) { e.preventDefault(); selectPlanet(k, true); }
        });
    });

    /* ---------- ближайший сеанс ---------- */
    var rows = qa('.session');
    var nowDate = new Date();
    var minutesNow = nowDate.getHours() * 60 + nowDate.getMinutes();
    var next = null;
    rows.forEach(function (r) {
        var p = r.getAttribute('data-time').split(':');
        var m = parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
        if (next === null && m > minutesNow) { next = r; }
    });
    var nextEl = q('#now-next');
    if (nextEl) {
        if (next) {
            next.setAttribute('data-next', 'true');
            nextEl.textContent = next.getAttribute('data-time') + ' · ' + q('.session__title', next).textContent;
        } else {
            nextEl.textContent = 'Сегодня сеансы закончились. Завтра с 10:00';
        }
    }

    /* ---------- форма: подстановка и сумма ---------- */
    var sel = q('#session');
    var type = q('#ticket');
    var count = q('#count');
    var total = q('#total');
    var form = q('#buy-form');
    var notice = q('#notice');

    function calc() {
        var price = parseInt(type.options[type.selectedIndex].getAttribute('data-price'), 10) || 0;
        var n = parseInt(count.value, 10);
        if (!(n > 0)) { n = 0; }
        total.textContent = (price * n).toLocaleString('ru-RU') + ' ★';
    }

    if (sel && type && count && total) {
        qa('[data-session]').forEach(function (a) {
            a.addEventListener('click', function () { sel.value = a.getAttribute('data-session'); });
        });
        qa('[data-ticket]').forEach(function (a) {
            a.addEventListener('click', function () { type.value = a.getAttribute('data-ticket'); calc(); });
        });
        type.addEventListener('change', calc);
        count.addEventListener('input', calc);
        calc();
    }

    if (form && notice) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = q('#name').value.trim();
            var when = sel.options[sel.selectedIndex].text;
            notice.textContent = 'Спасибо, ' + name + '! Заявка принята: ' + when + ', ' +
                count.value + ' шт., итого ' + total.textContent + '. Это учебный сайт, поэтому билет не оформляется.';
            notice.hidden = false;
        });
    }
}());
