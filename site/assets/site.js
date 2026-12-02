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
    window.addEventListener('resize', function () { if (window.innerWidth >= 1180) fechar(); });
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

  /* ---------- seis à mesa: lê seis-a-mesa.txt ----------
     Um bloco por conjunto, a começar em «conjunto:». Ver as instruções no próprio ficheiro.
     Os conjuntos marcados «exemplo: sim» só aparecem fora de garrafeira33.com
     (ou com ?exemplos=1 no fim do endereço; ?exemplos=0 mostra o que o público vê). */
  var FORMAS = [
    'M16 4h8v30c0 8 10 10 10 22v66a4 4 0 0 1-4 4h-20a4 4 0 0 1-4-4v-66c0-12 10-14 10-22z',
    'M17 4h6v22c0 15 12 23 12 42v54a4 4 0 0 1-4 4h-22a4 4 0 0 1-4-4v-54c0-19 12-27 12-42z',
    'M16 4h8v20c0 16 13 24 13 44v54a4 4 0 0 1-4 4h-26a4 4 0 0 1-4-4v-54c0-20 13-28 13-44z'
  ];
  function desenhoGarrafas(semente) {
    var p = '';
    for (var i = 0; i < 6; i++) p += '<path transform="translate(' + (i * 54 + 11) + ' 0)" d="' + FORMAS[(semente + i * (1 + semente % 2)) % 3] + '"/>';
    return '<svg class="conj__desenho" viewBox="0 0 332 140" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      p + '<path d="M0 134h332"/></svg>';
  }
  function semAcentos(t) { return t.normalize ? t.normalize('NFD').replace(/[̀-ͯ]/g, '') : t; }
  function lerSeis(texto) {
    var conjuntos = [], c = null;
    texto.replace(/^﻿/, '').split(/\r?\n/).forEach(function (linha) {
      linha = linha.trim();
      if (!linha || linha.charAt(0) === '#') return;
      if (linha.indexOf('|') >= 0) {
        if (!c) return;
        var p = linha.split('|').map(function (x) { return x.trim(); });
        if (p[0] || p[1]) c.vinhos.push({ produtor: p[0], vinho: p[1] || '', ano: p[2] || '' });
        return;
      }
      var m = /^([^:]+):\s*(.*)$/.exec(linha); if (!m) return;
      var chave = semAcentos(m[1]).trim().toLowerCase(), valor = m[2].trim();
      if (chave === 'conjunto') { c = { n: valor.replace(/^n\s*[ºo.]\s*/i, ''), preco: '', servida: false, exemplo: false, vinhos: [] }; conjuntos.push(c); return; }
      if (!c) return;
      if (chave === 'preco') c.preco = valor.replace(/[^\d.,]/g, '');
      else if (chave === 'estado') c.servida = /servid/i.test(valor);
      else if (chave === 'exemplo') c.exemplo = /^(s|x|1)/i.test(valor);
    });
    return conjuntos.filter(function (x) { return x.n && x.vinhos.length; });
  }
  function cartao(c, whatsapp) {
    var a = el('article', 'conj' + (c.servida ? ' conj--servida' : ''));
    var nomeFoto = 'seis-' + c.n.replace(/[^0-9A-Za-z_-]/g, '');
    var f = el('figure', 'foto conj__foto'); f.setAttribute('data-foto', nomeFoto);
    f.innerHTML = desenhoGarrafas(parseInt(c.n, 10) || 0);
    var img = d.createElement('img'), cdn = '/.netlify/images?url=/fotos/' + nomeFoto + '.jpg&q=72&w=';
    img.alt = 'As seis garrafas do Seis à Mesa nº ' + c.n; img.loading = 'lazy'; img.decoding = 'async';
    img.sizes = '(min-width:861px) 46vw, 100vw';
    img.srcset = cdn + '560 560w, ' + cdn + '840 840w, ' + cdn + '1100 1100w, ' + cdn + '1600 1600w';
    img.src = cdn + '1100';
    f.appendChild(img);
    if (c.servida) f.appendChild(el('span', 'conj__etiqueta', 'Servida'));
    if (c.exemplo) f.appendChild(el('span', 'conj__etiqueta conj__etiqueta--exemplo', 'Exemplo'));
    var corpo = el('div', 'conj__corpo'), topo = el('div', 'conj__topo');
    var h = el('h3', 'conj__titulo'); h.appendChild(el('span', 'conj__nome', 'Seis à Mesa')); h.appendChild(el('span', 'so-leitor', ' · ')); h.appendChild(el('span', 'conj__num', 'nº ' + c.n));
    topo.appendChild(h);
    if (c.preco) { var pr = el('p', 'conj__preco'); pr.appendChild(el('b', '', c.preco + ' €')); pr.appendChild(el('span', '', 'por pessoa')); topo.appendChild(pr); }
    var ul = el('ul', 'conj__vinhos');
    c.vinhos.forEach(function (v) {
      var li = el('li'), nome = el('span');
      if (v.produtor) nome.appendChild(el('b', '', v.produtor));
      if (v.vinho && v.vinho !== v.produtor) nome.appendChild(d.createTextNode((v.produtor ? ' ' : '') + v.vinho));
      li.appendChild(nome); li.appendChild(el('span', 'conj__ano', v.ano || 'NV')); ul.appendChild(li);
    });
    var fim = el('div', 'conj__fim');
    if (c.servida) fim.appendChild(el('p', 'conj__servida', 'Esta mesa já foi servida. Entra outro conjunto no lugar dela.'));
    else {
      var b = el('a', 'btn solid', 'Reservar esta mesa');
      b.href = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent('Olá! Quero reservar a mesa do Seis à Mesa nº ' + c.n + '.');
      b.target = '_blank'; b.rel = 'noopener'; b.setAttribute('aria-label', 'Reservar esta mesa: Seis à Mesa nº ' + c.n + ', pelo WhatsApp');
      fim.appendChild(b); fim.appendChild(el('small', '', 'Até 8 pessoas · pelo WhatsApp'));
    }
    corpo.appendChild(topo); corpo.appendChild(ul); corpo.appendChild(fim);
    a.appendChild(f); a.appendChild(corpo);
    return a;
  }
  var seis = d.querySelector('[data-seis]');
  if (seis && window.fetch) {
    var noSite = /(^|\.)garrafeira33\.com$/.test(location.hostname), qe = /[?&]exemplos=([01])/.exec(location.search);
    var comExemplos = qe ? qe[1] === '1' : !noSite, whatsapp = seis.getAttribute('data-whatsapp') || '351914339984';
    fetch('seis-a-mesa.txt', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (txt) {
      if (/^\s*</.test(txt)) throw new Error('não é o ficheiro dos conjuntos');
      var todos = lerSeis(txt).filter(function (c) { return comExemplos || !c.exemplo; });
      var ordem = todos.filter(function (c) { return !c.servida; }).concat(todos.filter(function (c) { return c.servida; }));
      seis.textContent = '';
      if (!ordem.length) { seis.appendChild(el('p', 'seis__aviso', 'Os conjuntos estão todos servidos. O próximo está a caminho; os sócios do clube sabem primeiro.')); return; }
      ordem.forEach(function (c) { seis.appendChild(cartao(c, whatsapp)); });
    }).catch(function () { /* fica o parágrafo que já está na página */ });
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
