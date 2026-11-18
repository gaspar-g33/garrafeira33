/* Garrafeira 33 · v3 — menu, agenda e entrada suave das secções. Sem bibliotecas. */
(function () {
  'use strict';
  var d = document, raiz = d.documentElement;

  /* ---------- menu (telemóvel) ---------- */
  var botao = d.querySelector('.nav__menu'), menu = d.getElementById('menu');
  function fechar() { raiz.classList.remove('menu-aberto'); if (botao) { botao.setAttribute('aria-expanded', 'false'); botao.textContent = 'Menu'; } }
  if (botao && menu) {
    botao.addEventListener('click', function () {
      var abrir = !raiz.classList.contains('menu-aberto');
      if (!abrir) return fechar();
      raiz.classList.add('menu-aberto'); botao.setAttribute('aria-expanded', 'true'); botao.textContent = 'Fechar';
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) fechar(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1020) fechar(); });
  }

  /* ---------- agenda: lê agenda.txt ----------
     Uma linha por data:  data | tipo | título | nota (opcional) | link (opcional)
     A data pode ser 2026-12-04 ou 04/12/2026. Datas passadas deixam de aparecer. */
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  function lerData(t) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t), a, me, di;
    if (m) { a = +m[1]; me = +m[2]; di = +m[3]; }
    else if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(t))) { di = +m[1]; me = +m[2]; a = +m[3]; }
    else return null;
    var dt = new Date(a, me - 1, di);
    return (dt.getFullYear() === a && dt.getMonth() === me - 1 && dt.getDate() === di) ? dt : null;
  }
  function lerAgenda(texto) {
    var itens = [];
    texto.replace(/^﻿/, '').split(/\r?\n/).forEach(function (linha) {
      linha = linha.trim();
      if (!linha || linha.charAt(0) === '#') return;
      var c = linha.split('|').map(function (x) { return x.trim(); });
      var data = lerData(c[0]);
      if (!data || !c[2]) { if (window.console) console.warn('agenda.txt: linha ignorada →', linha); return; }
      itens.push({ data: data, tipo: c[1] || '', titulo: c[2], nota: c[3] || '', link: c[4] || '' });
    });
    return itens.sort(function (x, y) { return x.data - y.data; });
  }
  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function iso(dt) { return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); }

  function desenhar(lista, itens) {
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var futuros = itens.filter(function (i) { return i.data >= hoje; });
    lista.textContent = '';
    if (!futuros.length) { lista.appendChild(el('li', 'agenda__vazia', 'Novas datas em breve.')); return; }
    futuros.forEach(function (i, n) {
      var li = el('li', 'data');
      var t = el('time', 'data__dia'); t.setAttribute('datetime', iso(i.data));
      t.appendChild(el('span', 'data__num', String(i.data.getDate())));
      t.appendChild(el('span', 'data__mes', MESES[i.data.getMonth()] + ' ' + i.data.getFullYear()));
      t.appendChild(el('span', 'data__sem', DIAS[i.data.getDay()]));
      var x = el('div', 'data__txt');
      if (i.tipo) x.appendChild(el('span', 'k', i.tipo));
      x.appendChild(el('h3', '', i.titulo));
      if (i.nota) x.appendChild(el('p', 'data__nota', i.nota));
      var lado = el('div', 'data__lado');
      if (n === 0) lado.appendChild(el('span', 'data__seguir', 'A seguir'));
      if (/^(https?:\/\/|mailto:)/i.test(i.link)) {
        var a = el('a', 'data__link seta', 'Inscrição →'); a.href = i.link;
        if (/^http/i.test(i.link)) { a.target = '_blank'; a.rel = 'noopener'; }
        lado.appendChild(a);
      }
      li.appendChild(t); li.appendChild(x); li.appendChild(lado); lista.appendChild(li);
    });
  }
  function daPagina(lista) {
    return [].map.call(lista.querySelectorAll('li.data'), function (li) {
      var t = li.querySelector('time'), k = li.querySelector('.k'), h = li.querySelector('h3'), n = li.querySelector('.data__nota');
      return { data: lerData(t ? t.getAttribute('datetime') : ''), tipo: k ? k.textContent : '', titulo: h ? h.textContent : '', nota: n ? n.textContent : '', link: '' };
    }).filter(function (i) { return i.data; });
  }
  var lista = d.querySelector('[data-agenda]');
  if (lista) {
    var reserva = daPagina(lista);
    var usarReserva = function () { desenhar(lista, reserva); };
    if (window.fetch) {
      fetch('agenda.txt', { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      }).then(function (txt) {
        if (/^\s*</.test(txt)) throw new Error('não é a agenda');
        desenhar(lista, lerAgenda(txt));
      }).catch(usarReserva);
    } else usarReserva();
  }

  /* ---------- secção ativa na navegação ---------- */
  var ligacoes = {};
  [].forEach.call(d.querySelectorAll('.nav__links a[href^="#"]'), function (a) { ligacoes[a.getAttribute('href').slice(1)] = a; });

  /* ---------- entrada suave ---------- */
  if ('IntersectionObserver' in window) {
    var blocos = [].slice.call(d.querySelectorAll('.rv'));
    var alto = window.innerHeight;
    blocos.forEach(function (b) { if (b.getBoundingClientRect().top < alto * 0.92) b.classList.add('visivel'); });
    raiz.classList.add('rv-on');
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    blocos.forEach(function (b) { if (!b.classList.contains('visivel')) obs.observe(b); });

    var secs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = ligacoes[e.target.id]; if (!a) return;
        if (e.isIntersecting) { for (var k in ligacoes) ligacoes[k].classList.remove('aqui'); a.classList.add('aqui'); }
        else a.classList.remove('aqui');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    [].forEach.call(d.querySelectorAll('main section[id]'), function (s) { secs.observe(s); });
  }
})();
