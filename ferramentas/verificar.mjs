// Verificação do site antes de publicar. Não precisa de instalar nada.
//   node ferramentas/verificar.mjs          verifica os ficheiros
//   node ferramentas/verificar.mjs --rede   verifica também se os links de fora respondem
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const ler = (f) => fs.readFileSync(path.join(site, f), 'utf8');
const existe = (f) => fs.existsSync(path.join(site, f));
let erros = 0, avisos = 0;
const ok = (m) => console.log('  ✓ ' + m);
const erro = (m) => { erros++; console.log('  ✗ ' + m); };
const aviso = (m) => { avisos++; console.log('  ! ' + m); };
const titulo = (m) => console.log('\n' + m);

const paginas = ['index.html', 'privacidade.html', '404.html'];
const html = Object.fromEntries(paginas.map((p) => [p, ler(p)]));
const semTags = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const index = html['index.html'], texto = semTags(index);

titulo('Regras da casa');
const proibida = ['des', 'conto'].join('');
const comProibida = [...paginas, 'agenda.txt', 'assets/site.js', 'assets/site.css'].filter((f) => ler(f).toLowerCase().includes(proibida));
comProibida.length ? erro(`a palavra proibida aparece em: ${comProibida.join(', ')}`) : ok('a palavra proibida não aparece em lado nenhum');
for (const preco of ['100 €', '300 €', '900 €']) texto.includes(preco) ? ok(`preço ${preco}`) : erro(`falta o preço ${preco}`);
const fixos = {
  'link da matrícula': 'https://shiftershop.notion.site/7cdaf683aab44fdda93fe0de8b10dc24?pvs=105',
  'link do regulamento': 'https://shiftershop.notion.site/Regulamento-do-Garrafeira-33-3d25e103d2738194a9f0d00a3c185b6a',
  'contacto do clube': 'mailto:gaspar@garrafeira33.com',
};
for (const [nome, v] of Object.entries(fixos)) index.includes(v) ? ok(nome) : erro(`falta o ${nome}: ${v}`);
const horario = ['Terça a sábado', '12:30 – 15:00', '19:30 – 23:00', 'Domingo e segunda', 'Encerrado'];
horario.every((h) => texto.includes(h)) ? ok('horário intacto') : erro('o horário foi alterado');
const fontes = [...ler('assets/site.css').matchAll(/font-family:([^;}]+)/g)].map((m) => m[1].trim());
fontes.every((f) => /^"Montserrat"(,Arial,sans-serif)?$|^inherit$/.test(f)) ? ok('só Montserrat') : erro('tipos de letra a mais: ' + [...new Set(fontes)].join(' | '));
/https?:\/\/(?!garrafeira33\.com)[^"' )]+\.(css|js|woff2?)/.test(Object.values(html).join('')) ? erro('há ficheiros carregados de outros sites') : ok('nada é carregado de outros sites');

titulo('Ligações e ficheiros');
for (const p of paginas) {
  const h = html[p];
  const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:)/.test(u) || u.startsWith('/.netlify/')) continue;
    if (u.startsWith('#')) { if (!ids.has(u.slice(1))) erro(`${p}: âncora ${u} não existe`); continue; }
    const [caminho, ancora] = u.split('#');
    const f = caminho.replace(/\?.*$/, '').replace(/^\.?\//, '') || 'index.html';
    if (!existe(f)) erro(`${p}: ${u} não existe`);
    else if (ancora && f.endsWith('.html') && !new RegExp(`\\sid="${ancora}"`).test(ler(f))) erro(`${p}: âncora #${ancora} não existe em ${f}`);
  }
}
if (!erros) ok('todas as ligações internas e ficheiros existem');
const externos = [...new Set(Object.values(html).flatMap((h) => [...h.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))))].filter((u) => !u.startsWith('https://garrafeira33.com'));
console.log(`  · ${externos.length} ligações para fora`);

titulo('Pré-visualização de partilha');
const meta = (n) => (index.match(new RegExp(`<meta (?:property|name)="${n}" content="([^"]*)"`)) || [])[1];
for (const n of ['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:image:width', 'og:image:height', 'twitter:card', 'twitter:image']) meta(n) ? ok(`${n} = ${meta(n)}`) : erro(`falta ${n}`);
const img = meta('og:image') || '';
if (!img.startsWith('https://garrafeira33.com/')) erro('og:image tem de ser um endereço completo em https://garrafeira33.com/');
else {
  const f = img.replace('https://garrafeira33.com/', '');
  if (!existe(f)) erro(`a imagem de partilha ${f} não existe`);
  else {
    const b = fs.readFileSync(path.join(site, f));
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20), kb = Math.round(b.length / 1024);
    w === 1200 && h === 630 ? ok(`${f}: 1200×630`) : erro(`${f}: ${w}×${h}, devia ser 1200×630`);
    kb < 300 ? ok(`${f}: ${kb} KB (o WhatsApp quer menos de 300 KB)`) : erro(`${f}: ${kb} KB, pesada demais para o WhatsApp`);
  }
}

titulo('Agenda (agenda.txt)');
const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
let futuras = 0;
ler('agenda.txt').split(/\r?\n/).forEach((l, n) => {
  l = l.trim(); if (!l || l.startsWith('#')) return;
  const c = l.split('|').map((x) => x.trim());
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(c[0]), d;
  if (m) d = new Date(+m[1], +m[2] - 1, +m[3]);
  else if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(c[0]))) d = new Date(+m[3], +m[2] - 1, +m[1]);
  if (!d || isNaN(d) || !c[2]) return erro(`linha ${n + 1} não se percebe e vai ser ignorada: ${l}`);
  const passou = d < hoje; if (!passou) futuras++;
  console.log(`  ${passou ? '–' : '✓'} ${d.toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${c[1]} · ${c[2]}${passou ? '  (já passou, não aparece)' : ''}`);
  if (c[4] && !/^(https?:\/\/|mailto:)/.test(c[4])) aviso(`linha ${n + 1}: o link tem de começar por https:// ou mailto:`);
});
if (!futuras) aviso('não há datas por vir: a agenda mostra «Novas datas em breve.»');

titulo('Fotografias (site/fotos)');
const espacos = [...index.matchAll(/<figure[^>]*data-foto="([^"]+)"/g)].map((m) => m[1]);
const pasta = fs.readdirSync(path.join(site, 'fotos'));
for (const e of espacos) {
  if (pasta.includes(e + '.jpg')) {
    const mb = fs.statSync(path.join(site, 'fotos', e + '.jpg')).size / 1048576;
    mb > 1.5 ? aviso(`${e}.jpg tem ${mb.toFixed(1)} MB: convém exportar mais leve (lado maior até 2400 px)`) : ok(`${e}.jpg`);
  } else {
    const parecido = pasta.find((f) => f.toLowerCase().replace(/\.(jpe?g|png|webp|heic)$/i, '') === e);
    aviso(`falta ${e}.jpg` + (parecido ? `  (existe «${parecido}»: o nome tem de ser exatamente ${e}.jpg)` : ''));
  }
}
for (const f of pasta) if (!/^LEIA-ME\.txt$/.test(f) && !espacos.includes(f.replace(/\.jpg$/, ''))) aviso(`«${f}» está na pasta mas nenhum espaço o usa`);

titulo('Política de privacidade');
const priv = html['privacidade.html'];
if (/class="rascunho"/.test(priv)) erro('ainda tem o aviso de rascunho');
const emBranco = [...semTags(priv).matchAll(/\[[^\]]{3,}\]/g)].map((m) => m[0]);
emBranco.length ? erro(`tem espaços por preencher: ${emBranco.join(' · ')}`) : ok('sem espaços por preencher');
if (/name="robots" content="noindex"/.test(priv)) aviso('está escondida dos motores de busca (noindex)');

if (process.argv.includes('--rede')) {
  titulo('Ligações para fora');
  for (const u of externos) {
    try {
      const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (verificacao de ligacoes)' }, signal: AbortSignal.timeout(15000) });
      r.status < 400 ? ok(`${r.status}  ${u}`) : aviso(`${r.status}  ${u}`);
    } catch (e) { aviso(`sem resposta  ${u}  (${e.cause?.code || e.name})`); }
  }
}

console.log(`\n${erros ? '✗' : '✓'} ${erros} erros, ${avisos} avisos\n`);
process.exit(erros ? 1 : 0);
