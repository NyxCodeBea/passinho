import { FASES, SEMANAS, MESES, NOMES, ULTIMA, ETAPA } from './fases.js';
import { E, salvar, dia, sequencia, semana, proximaFase, paraRevisar, marcarErro, marcarAcerto, jogadasHoje, venceuNivel } from './estado.js';
import { MUNDOS, POR_DIA, TOTAL, mundoDe, nivel, andar, estrelas } from './jogo.js';
import * as nuvem from './nuvem.js';
import * as prof from './professora.js';
import * as cofre from './cofre.js';
import * as py from './python.js';
import { mascote } from './mascote.js';
// Ninguém pode pôr o Passinho dentro de outra página para enganar os toques.
if (self !== top) { document.body.textContent = 'Abra o Passinho direto no endereço dele.'; throw new Error('dentro de outra página'); }
const VERSAO = '1.4.1';
const $ = s => document.querySelector(s), app = $('#app'), folha = $('#folha');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rico = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const pausa = ms => new Promise(r => setTimeout(r, ms));
const svg = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const I = {
  fogo: '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 2C16 8 23 11 23 18C23 23 19 26 14 26C9 26 5 23 5 18C5 14 8 12 9 8C11 9 12 11 12 13C14 10 14.5 6 14 2Z" fill="#FF8A3D"/><path d="M14 14C15 17 18 18 18 21C18 24 16 25 14 25C12 25 10 24 10 21C10 19 12 17 14 14Z" fill="#FFD25E"/></svg>',
  astro: '<svg class="fr" viewBox="0 0 28 28" role="img" aria-label="Estrela"><path d="M14 3L17.3 10L25 11L19.4 16.3L20.8 24L14 20.2L7.2 24L8.6 16.3L3 11L10.7 10Z" fill="#FFC24B" stroke="#FFC24B" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  estrela: '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 3L17.3 10L25 11L19.4 16.3L20.8 24L14 20.2L7.2 24L8.6 16.3L3 11L10.7 10Z" fill="#FFC24B" stroke="#FFC24B" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  rever: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#F0659D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 14A9 9 0 1 1 20 7.3M21.5 2V9H14.5"/></svg>',
  maca: '<svg class="fr" viewBox="0 0 28 28" role="img" aria-label="Maçã"><path d="M14 9C11 6 4 7 4 14C4 20 8 25 11 25C12.5 25 13 24.3 14 24.3C15 24.3 15.500 25 17 25C20 25 24 20 24 14C24 7 17 6 14 9Z" fill="#F0476F"/><path d="M14 9C14 6 15 4 17 2.500" stroke="#7A4A2A" stroke-width="2.200" stroke-linecap="round" fill="none"/><path d="M16 6C18 3 21 3 23 4C22 7 19 8 16 6Z" fill="#35B58A"/><path d="M7.500 13C7.800 11.500 9 10.500 10.500 10.500" stroke="#FFC4D0" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
  pedra: '<svg class="fr" viewBox="0 0 28 28" role="img" aria-label="Pedra"><path d="M3 21C2 15 7 7 13 7C20 6 26 14 25 20C24 24 4 24 3 21Z" fill="#9A8DB8"/><path d="M8 14C9 11.500 11 10.500 13 10.500" stroke="#D3CAE6" stroke-width="2.500" stroke-linecap="round" fill="none"/></svg>',
  cadeado: '<svg class="pill" viewBox="0 0 28 28" role="img" aria-label="Bloqueada"><circle cx="14" cy="14" r="13" fill="#ECE7F8"/><rect x="8.500" y="13" width="11" height="8" rx="2.500" fill="#6B5C88"/><path d="M10.500 13V10.500A3.500 3.500 0 0 1 17.500 10.500V13" fill="none" stroke="#6B5C88" stroke-width="2.200"/></svg>',
  ok: '<svg class="pill" viewBox="0 0 28 28" role="img" aria-label="Feita"><circle cx="14" cy="14" r="13" fill="#1F8C68"/><path d="M8.500 14.500L12.500 18.500L20 10.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  certo: svg('<path d="M5 12.500L10 17.500L19.500 7"/>'), seta: svg('<path d="M9 5L16 12L9 19"/>', 'width="22" height="22"'), x: svg('<path d="M6 6L18 18M18 6L6 18"/>', 'width="22" height="22"'),
  tranca: svg('<rect x="5.500" y="11" width="13" height="9" rx="2.500" fill="currentColor"/><path d="M8.500 11V8A3.500 3.500 0 0 1 15.500 8V11"/>'),
};
const SETA = { C: ['Subir', 'M12 19V5M6 11L12 5L18 11'], B: ['Descer', 'M12 5V19M6 13L12 19L18 13'], E: ['Esquerda', 'M19 12H5M11 6L5 12L11 18'], D: ['Direita', 'M5 12H19M13 6L19 12L13 18'] };
const seta = k => svg(`<path d="${SETA[k][1]}"/>`);

let aba = 'hoje', S = null, prog = null, acoes = {};

function pintar(html, a, foco = true) { acoes = a; app.innerHTML = html; if (foco) app.querySelector('h1')?.focus({ preventScroll: true }); }
function clique(ev) { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const [n, v] = b.dataset.a.split(':'); (this === folha ? acoesF : acoes)[n]?.(v, b, ev); }
app.addEventListener('click', clique); folha.addEventListener('click', function (e) { if (e.target === folha) return fechar(); clique.call(this, e); });
let acoesF = {}, volta = null;
function abrirFolha(html, a = {}) { if (!volta) volta = document.activeElement; acoesF = { fechar, ...a }; folha.innerHTML = `<div class="fl" role="dialog" aria-modal="true">${html}</div>`; app.inert = true; folha.querySelector('h2')?.setAttribute('tabindex', '-1'); folha.querySelector('h2')?.focus(); }
function fechar() { folha.innerHTML = ''; app.inert = false; volta?.isConnected && volta.focus?.({ preventScroll: true }); volta = null; }
addEventListener('keydown', e => { if (e.key === 'Escape' && folha.innerHTML) fechar(); });

// ---------- menu ----------
const MENU = [['hoje', 'Hoje', '<path d="M4 11L12 4L20 11V19A1.500 1.500 0 0 1 18.500 20.500H5.500A1.500 1.500 0 0 1 4 19Z"/><path d="M10 20V15H14V20"/>'], ['trilha', 'Trilha', '<circle cx="6" cy="18.500" r="2.500"/><circle cx="18" cy="5.500" r="2.500"/><path d="M8.500 18.500H15A3.500 3.500 0 0 0 15 12H9A3.500 3.500 0 0 1 9 5.500H15.500"/>'], ['jogo', 'Jogar', '<path d="M12 8C9 5 4 6 4 12.5C4 17.500 7.500 21 10 21C11 21 11.300 20.500 12 20.500C12.700 20.500 13 21 14 21C16.500 21 20 17.500 20 12.500C20 6 15 5 12 8Z"/><path d="M12 8C12 5.500 13 4 14.500 3"/>'], ['programas', 'Programas', '<path d="M8 7L3 12L8 17M16 7L21 12L16 17"/>'], ['ajustes', 'Ajustes', '<path d="M4 7H12M19 7H20M4 17H5M12 17H20"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>']];
const nav = () => `<nav class="nav" aria-label="Menu">${MENU.map(([k, n, d]) => `<button data-a="ir:${k}" ${aba === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${n}</button>`).join('')}</nav>`;
const TELAS = { hoje, trilha, jogo: menuJogo, programas, ajustes };
function ir(k) { S = null; prog = null; aba = k; TELAS[k](); }

// ---------- entrada ----------
// Sem entrar na conta, nada aparece: nem nome, nem progresso, nem programas.
function entrada(msg = '') {
  S = null; prog = null; aba = ''; fechar();
  pintar(`<main class="tela f1"><form class="rola" id="fl" style="justify-content:center;gap:16px"><div style="width:min(210px,54vw);margin:auto auto 0">${mascote('oi', 'vivo')}</div>
  <h1 tabindex="-1" style="font-size:36px;text-align:center">Passinho</h1>
  <div class="card pilha"><label class="campo">E-mail<input id="mail" type="email" autocomplete="username" autocapitalize="off" required></label><label class="campo">Senha<input id="senha" type="password" autocomplete="current-password" required></label><p id="el" class="erro" role="alert">${esc(msg)}</p></div>
  <button class="btn">Entrar</button><button type="button" class="peq" data-a="esqueci" style="margin:0 auto auto;background:none">Esqueci a senha</button></form></main>`, {
    esqueci: async (_, b) => { const m = $('#mail').value.trim(), l = $('#el'); if (!m) { l.textContent = 'Escreva o seu e-mail primeiro.'; return; } b.disabled = true; try { await nuvem.esqueci(m); l.textContent = 'Se esse e-mail tiver conta, vai chegar um link. A senha nova é criada no Traço e vale nos dois.'; } catch { l.textContent = 'Sem internet agora. Tente de novo.'; } b.disabled = false; } }, false);
  $('#fl').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#fl .btn'), l = $('#el'); b.disabled = true; b.textContent = 'Entrando...'; l.textContent = '';
    try { await nuvem.entrar($('#mail').value, $('#senha').value); abrirApp(); } catch (x) { if (l.isConnected) { l.textContent = x.message; b.disabled = false; b.textContent = 'Entrar'; } }
  };
}
function abrirApp() { if (!nuvem.conta()) return entrada(); E().nome ? ir('hoje') : comeco(); }
function comeco() {
  pintar(`<main class="tela f1"><form class="rola" id="fn" style="justify-content:center;gap:18px"><div style="width:min(250px,64vw);margin:auto auto 0">${mascote('oi', 'vivo')}</div>
  <h1 tabindex="-1" style="font-size:32px;text-align:center">Oi! Vamos brincar?</h1><p style="text-align:center;font-size:17px;font-weight:700">Vou te ensinar Python desde o comecinho, um passinho por dia.</p>
  <label class="campo card">Como posso te chamar?<input id="nome" maxlength="24" autocomplete="given-name" required></label>
  <button class="btn" style="margin-bottom:auto">Começar</button></form></main>`, {}, false);
  $('#fn').onsubmit = e => { e.preventDefault(); const n = $('#nome').value.trim(); if (!n) return; Object.assign(E(), { nome: n, tsNome: Date.now() }); salvar(); ir('hoje'); };
}

// ---------- hoje ----------
function hoje() {
  const n = proximaFase(), tem = n <= ULTIMA, rev = paraRevisar().length, seq = sequencia(), fez = E().dias[dia()], sem = Math.min(3, Math.floor((n - 1) / 7));
  const fala = fez ? (tem ? 'Já valeu o dia! Quer mais?' : 'Semana completa!') : seq ? 'Só um passinho!' : 'Vamos dar o primeiro?';
  const meio = E().passo?.fase === n && tem;
  const linha = (k, cor) => { const f = E().feitas[k]; return `<button class="card item" data-a="fase:${k}"><div class="sel" style="background:${cor}">${k}</div><div><b>${NOMES[k]}</b><span class="s mut">${f ? 'Feita' : k > ULTIMA ? 'Chega em breve' : 'Abre depois da fase ' + (k - 1)}</span></div>${f ? I.ok : I.cadeado}</button>`; };
  pintar(`<div class="tela f1"><main class="rola"><div class="topo"><h1 tabindex="-1">Oi, ${esc(E().nome)}!</h1><p>${fez ? 'Que bom te ver!' : 'Pronta para hoje?'}</p><div class="bolha">${fala}</div>${mascote(fez ? 'festa' : 'oi', 'vivo')}</div>
  <div class="tres"><div class="card mini">${I.fogo}<b>${seq} ${seq === 1 ? 'dia' : 'dias'}</b><span>em seguida</span></div><div class="card mini">${I.estrela}<b>${Object.keys(E().feitas).length}</b><span>fases feitas</span></div><button class="card mini" data-a="revisar" ${rev ? '' : 'disabled'}>${I.rever}<b>${rev}</b><span>para revisar</span></button></div>
  ${tem ? `<section class="hoje"><div class="lin"><h2>${NOMES[n]}</h2><span class="s">Fase ${n}</span></div><div class="sete" role="img" aria-label="${(n - 1) % 7} de 7 fases da semana">${[...Array(7)].map((_, i) => `<i class="${E().feitas[sem * 7 + i + 1] ? 'ok' : ''}"></i>`).join('')}</div><div class="lin"><span class="s">Uns 5 minutos</span><button class="peq" data-a="jogar:${n}">${meio ? 'Continuar' : 'Começar'}</button></div></section>`
    : `<section class="hoje"><h2>Semana 1 completa!</h2><p>Você fez todas as fases que existem até agora. As próximas estão a caminho.</p><button class="peq" data-a="ir:programas">Inventar um programa</button></section>`}
  <h2 class="sec">Sua trilha</h2><div class="lista">${n > 1 ? linha(n - 1, '#D6F3E6') : ''}${n < 28 ? linha(n + (tem ? 1 : 0), '#FFE1EC') : ''}</div></main>${nav()}</div>`,
  { ir, jogar: k => iniciar(+k), revisar, fase: k => espiar(+k) });
}

// ---------- trilha ----------
const CORES = ['#6C57DA', '#C2407A', '#1F7F63', '#A3591A'], X = [160, 218, 246, 212, 160, 106, 78];
function trilha() {
  const n = proximaFase(), P = 122;
  const uni = SEMANAS.map((s, u) => {
    const nos = s.fases.map((f, i) => {
      const k = u * 7 + i + 1, x = X[i], y = 16 + i * P, c = E().feitas[k] ? 'feita' : k === n && k <= ULTIMA ? 'atual' : 'presa';
      const comp = k === Math.min(n, ULTIMA) ? `<div class="companhia" style="left:${(x >= 160 ? x - 160 : x + 62) / 3.2}%;top:${y - 6}px">${mascote(n > ULTIMA ? 'cabecaFeliz' : 'cabeca', 'vivo')}</div>` : '';
      return `<button class="no ${c}" data-a="fase:${k}" style="left:${x / 3.2}%;top:${y}px" ${c === 'atual' ? 'aria-current="step"' : ''}><i>${c === 'feita' ? I.certo : c === 'atual' ? k : I.tranca}</i><span>${f}</span></button>${comp}`;
    }).join('');
    const pts = X.map((x, i) => [x, 48 + i * P]), d = pts.reduce((a, [x, y], i) => i ? a + `C${pts[i - 1][0]} ${y - P / 2} ${x} ${y - P / 2} ${x} ${y}` : `M${x} ${y}`, '');
    return `<section><div class="uni" style="background:${CORES[u]}"><h2>${s.nome}</h2><p>Semana ${u + 1}${u * 7 >= ULTIMA ? ', chega em breve' : ''}</p></div><div class="trilha" style="height:${P * 7 + 10}px;margin-top:22px"><svg class="cam" viewBox="0 0 320 ${P * 7 + 10}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#E0D6F5" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/></svg>${nos}</div></section>`;
  }).join('');
  pintar(`<div class="tela f2"><header class="cab"><h1 tabindex="-1">Sua trilha</h1><div class="fogo" role="img" aria-label="${sequencia()} dias em seguida">${I.fogo}${sequencia()}</div></header><main class="rola" style="padding-top:4px;gap:20px">${uni}<section class="lista"><h2 class="sec">Depois da sua base</h2>${MESES.map(([m, t]) => `<div class="card lin"><b>${m}</b><span class="mut">${t}</span></div>`).join('')}</section></main>${nav()}</div>`, { ir, fase: k => espiar(+k) });
  const alvo = app.querySelector('.atual') || [...app.querySelectorAll('.feita')].pop();
  if (alvo && n > 2) alvo.scrollIntoView({ block: 'center' });
}
function espiar(k) {
  const f = FASES[k], feita = E().feitas[k], n = proximaFase();
  const txt = feita ? 'Você aprendeu: ' + f.aprendeu + '.' : !f ? 'Esta fase ainda está sendo criada. Ela aparece aqui quando ficar pronta.' : k === n ? 'Você vai aprender: ' + f.aprendeu + '.' : `Ela abre quando você terminar a fase ${k - 1}.`;
  abrirFolha(`<h2>${NOMES[k]}</h2><p>${rico(txt)}</p>${feita || (f && k === n) ? `<button class="btn" data-a="vai">${feita ? 'Jogar de novo' : E().passo?.fase === k ? 'Continuar' : 'Começar'}</button>` : ''}<button class="btn claro" data-a="fechar">Fechar</button>`, { vai: () => { fechar(); iniciar(k); } });
}

// ---------- partida ----------
function aquecer() { navigator.serviceWorker?.controller?.postMessage('python'); py.abrir().catch(() => {}); }
function iniciar(k) {
  const p = E().passo;
  if (p && p.fase === k && p.fila.every(c => ETAPA[c])) { S = { ...p, erros: { ...p.erros } }; }
  else {
    const f = FASES[k];
    let velhas = Object.keys(E().rev).filter(id => ETAPA[id] && ETAPA[id].fase !== k);
    const fila = f.etapas.map((_, i) => k + '.' + i);
    if (f.revisao) {
      velhas.sort((a, b) => (E().rev[a].n - E().rev[b].n) || (E().rev[a].em < E().rev[b].em ? -1 : 1));
      const base = ['4d', '5b', '5f', '6a', '4c', '6b', '3b', '4f', '6d', '5d'].filter(id => !velhas.includes(id));
      fila.unshift(...velhas.slice(0, 6).concat(base).slice(0, 7).sort((a, b) => ETAPA[a].fase - ETAPA[b].fase).map(id => ETAPA[id].chave));
    } else { velhas = paraRevisar().filter(id => ETAPA[id] && ETAPA[id].fase !== k); fila.unshift(...velhas.slice(0, 2).map(id => ETAPA[id].chave)); }
    S = { fase: k, fila, pos: 0, erros: {}, extra: {}, denovo: !!E().feitas[k] };
  }
  aquecer(); etapa();
}
function revisar() {
  const ids = paraRevisar().filter(id => ETAPA[id]).slice(0, 6); if (!ids.length) return;
  S = { fase: 0, fila: ids.map(id => ETAPA[id].chave), pos: 0, erros: {}, extra: {} }; aquecer(); etapa();
}
function guardarPasso() { if (!S?.fase) return; E().passo = { fase: S.fase, fila: S.fila, pos: S.pos, erros: S.erros, extra: S.extra, denovo: S.denovo }; E().tsPasso = Date.now(); salvar(); }
function sairPartida() { guardarPasso(); ir(aba === 'trilha' ? 'trilha' : 'hoje'); }

const mistura = n => { const a = [...Array(n).keys()]; do { for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } } while (n > 1 && a.every((v, i) => v === i)); return a; };
let e, T; // etapa atual e a tentativa
function etapa() {
  if (S.pos >= S.fila.length) return terminar();
  e = ETAPA[S.fila[S.pos]]; const revendo = S.fase !== e.fase || S.extra[e.chave] === S.pos;
  T = { fala: e.fala || '', pose: e.t === 'conversa' ? 'oi' : 'pensa', falhas: 0, pistas: 0, ok: false, revendo };
  if (e.t === 'escolha') T.ordem = mistura(e.opcoes.length);
  if (e.t === 'ordem') T.ordem = mistura(e.itens.length);
  if (e.t === 'caminho') T.cmds = [...(e.cmds || [])];
  if (e.t === 'completar') { T.vagas = e.certo.map(() => null); T.banco = mistura(e.pecas.length); }
  if (e.t === 'codigo') { T.cod = e.inicio; T.fala = 'Escreva e toque em Rodar para eu falar!'; T.pose = 'oi'; }
  desenhar(true);
}
const semResposta = () => T.ok ? 'disabled' : '';
const CORPO = {
  conversa: () => (e.codigo ? `<pre class="cod">${esc(e.codigo)}</pre><div class="card saiu"><span class="mut">Aparece na tela</span><b>${esc(e.saida)}</b></div>` : '') + (e.cartoes ? `<div class="lista">${e.cartoes.map(([a, b]) => `<div class="card par"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>` : ''),
  escolha: () => (e.codigo ? `<pre class="cod">${esc(e.codigo)}</pre>` : '') + `<div class="lista">${T.ordem.map(i => `<button class="op ${T.ok && i === e.certo ? 'certa' : T.errou === i ? 'errada' : ''}" data-a="marcar:${i}" aria-pressed="${T.sel === i}" ${semResposta()}><span>${esc(e.opcoes[i])}</span></button>`).join('')}</div>`,
  erro: () => `<div class="lista">${e.itens.map((t, i) => `<button class="op ${T.ok && i === e.certo ? 'certa' : T.errou === i ? 'errada' : ''}" data-a="marcar:${i}" aria-pressed="${T.sel === i}" ${semResposta()}><em>${i + 1}</em><span>${esc(t)}</span></button>`).join('')}</div>`,
  ordem: () => `<div class="lista">${T.ordem.map((v, i) => `<button class="op ${e.mono ? 'mono' : ''} ${T.ok ? 'certa' : ''}" data-a="trocar:${i}" aria-pressed="${T.sel === i}" ${semResposta()}><em>${i + 1}</em><span>${esc(e.itens[v])}</span></button>`).join('')}</div>${T.ok ? '' : '<p class="dica">Toque em dois para trocar de lugar</p>'}`,
  caminho: () => {
    const [px, py_] = T.pos || e.ini, cel = [];
    for (let y = 0; y < e.h; y++) for (let x = 0; x < e.w; x++) { const eu = x === px && y === py_, m = x === e.fim[0] && y === e.fim[1], p = e.pedras.some(q => q[0] === x && q[1] === y), s = (e.estrelas || []).findIndex(q => q[0] === x && q[1] === y); cel.push(`<div class="cel">${eu ? mascote(T.ok ? 'cabecaFeliz' : 'cabeca') : m ? I.maca : p ? I.pedra : s >= 0 && !T.pegas?.has(s) ? I.astro : ''}</div>`); }
    const cur = T.cur < T.cmds.length && !T.anda && !T.ok ? T.cur : -1;
    const grade = `<div class="grade" style="--w:${e.w};--h:${e.h}">${cel.join('')}</div>`;
    if (e.cod) return grade + editor(T.cod, Math.min(6, Math.max(4, e.solucao.split('\n').length)), true);
    return `${grade}<div class="fita" aria-label="Suas ordens">${T.cmds.map((c, i) => `${i === cur ? '<i class="cur"></i>' : ''}<button class="${T.agora === i ? 'agora' : T.bug === i ? 'bug' : ''}" data-a="tirar:${i}" aria-label="Tirar ${SETA[c][0]}" ${T.anda || T.ok ? 'disabled' : ''}>${seta(c)}</button>`).join('') || '<span class="dica">Suas ordens aparecem aqui</span>'}</div>${e.exato && !T.ok ? `<p class="dica">${T.cmds.length} de ${e.max} ordens</p>` : ''}${T.ok ? '' : `<div class="setas">${['E', 'C', 'B', 'D'].map(c => `<button data-a="por:${c}" aria-label="${SETA[c][0]}" ${T.anda ? 'disabled' : ''}>${seta(c)}</button>`).join('')}</div>`}`;
  },
  completar: () => { let v = -1; return `<div class="cod">${e.partes.map(p => p === null ? (v++, `<button class="vaga ${T.vagas[v] === null ? '' : 'cheia'}" data-a="vaga:${v}" aria-label="${T.vagas[v] === null ? 'Espaço vazio' : 'Tirar ' + esc(e.pecas[T.vagas[v]])}" ${semResposta()}>${T.vagas[v] === null ? '' : esc(e.pecas[T.vagas[v]])}</button>`) : esc(p)).join('')}</div>${T.ok ? '' : `<div class="pecas">${T.banco.map(i => `<button data-a="peca:${i}" ${T.vagas.includes(i) ? 'disabled' : ''}>${esc(e.pecas[i])}</button>`).join('')}</div>`}`; },
  codigo: () => `<div class="card some">${rico(e.enunciado)}</div>${editor(T.cod, e.linhas || 3)}`,
};
const TECLAS = [['"', 'Aspas'], ['(', 'Abre parêntese'], [')', 'Fecha parêntese'], ['=', 'Igual'], [',', 'Vírgula'], [':', 'Dois pontos']];
const editor = (c, min, jogo) => `<div class="edit"><label for="cod">Seu código</label><div class="area"><div class="nums" aria-hidden="true"></div><textarea id="cod" data-min="${min}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Seu código em Python">${esc(c)}</textarea></div>${jogo ? `<div class="teclas coms">${['esquerda', 'cima', 'baixo', 'direita'].map(k => `<button data-a="comando:${k}">${k}</button>`).join('')}</div>` : ''}<div class="teclas">${TECLAS.map(([s, n]) => `<button data-a="tecla:${n}" aria-label="${n}" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`;
function ligarEditor(mudou) {
  const t = $('#cod'); if (!t) return;
  const ajusta = () => { const n = Math.max(+t.dataset.min, t.value.split('\n').length); t.rows = n; t.previousElementSibling.textContent = [...Array(n).keys()].map(i => i + 1).join('\n'); };
  t.oninput = () => { const v = py.arrumar(t.value); if (v !== t.value) { const p = t.selectionStart; t.value = v; t.setSelectionRange(p, p); } ajusta(); mudou(t.value); };
  t.onfocus = () => t.closest('.tela').classList.add('digitando'); t.onblur = () => setTimeout(() => { if (document.activeElement !== t) t.closest('.tela')?.classList.remove('digitando'); }, 120);
  app.querySelectorAll('.teclas button').forEach(b => { b.onpointerdown = ev => ev.preventDefault(); });
  ajusta();
}
const tecla = (_, b) => { const t = $('#cod'); t.focus({ preventScroll: true }); t.setRangeText(b.dataset.s, t.selectionStart, t.selectionEnd, 'end'); t.oninput(); };

// Escreve o comando em uma linha nova e deixa o cursor dentro dos parênteses.
const comando = k => { const t = $('#cod'); t.focus({ preventScroll: true }); const v = t.value, p = t.selectionStart, ini = v.lastIndexOf('\n', p - 1) + 1, f = v.indexOf('\n', p), fim = f < 0 ? v.length : f, cheia = v.slice(ini, fim).trim(), txt = (cheia ? '\n' : '') + k + '()'; t.setSelectionRange(fim, fim); t.setRangeText(txt, fim, fim, 'end'); t.setSelectionRange(fim + txt.length - 1, fim + txt.length - 1); t.oninput(); };
function desenhar(novo) {
  const y = novo ? 0 : app.querySelector('.rola')?.scrollTop || 0, conv = e.t === 'conversa', rodar = e.t === 'codigo' || !!e.cod, foco = novo ? null : document.activeElement?.dataset?.a;
  const pct = S.jogo ? Math.min(100, 100 * jogadasHoje() / POR_DIA) : Math.round(100 * (S.pos + (T.ok ? 1 : 0)) / S.fila.length);
  const fala = `<div class="fala ${rodar ? 'some' : ''}">${mascote(T.pose)}<div class="bolha" role="status">${T.revendo && T.fala === e.fala ? '<span class="s mut">Vamos rever</span><br>' : ''}${T.bruto ? `<b style="font:700 22px/1.3 var(--fd);white-space:pre-wrap">${esc(T.bruto)}</b><br>` : ''}${T.ganhou ? `<span class="tresest" role="img" aria-label="${T.ganhou} de 3 estrelas">${[1, 2, 3].map(k => `<i class="${k <= T.ganhou ? 'ok' : ''}">${I.estrela}</i>`).join('')}</span>` : ''}${rico(T.fala)}</div></div>`;
  pintar(`<div class="tela f2 ${e.t === "caminho" ? "tab" : ""} ${e.cod ? "tabcod" : ""}"><main class="rola"><div class="barra"><button class="fecha" data-a="sair" aria-label="${S.jogo ? 'Sair do jogo' : 'Sair da fase'}">${I.x}</button><div class="prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso da fase"><i style="width:${pct}%"></i></div><b>${S.jogo ? 'Nível ' + S.jogo : `${S.pos + 1} de ${S.fila.length}`}</b></div>
  <h1 class="tit ${e.cod ? 'some' : ''}" tabindex="-1">${esc(e.titulo)}</h1>${e.t === 'codigo' ? CORPO.codigo() + fala : fala + CORPO[e.t]()}</main>
  <div class="pe ${T.ok ? '' : 'dois'}">${T.ok ? '<button class="btn" data-a="segue">' + (S.jogo ? 'Próximo nível' : 'Continuar') + '</button>' : conv ? '<button class="btn rosa" data-a="outro">Como?</button><button class="btn" data-a="segue">Entendi</button>' : `<button class="btn rosa" data-a="pista">Pista</button><button class="btn" data-a="testar" ${pronto() ? '' : 'disabled'}>${T.roda ? 'Rodando...' : rodar ? 'Rodar' : 'Testar'}</button>`}</div></div>`, ACOES, novo);
  const r = app.querySelector('.rola'); r.scrollTop = y;
  if (rodar) ligarEditor(v => { T.cod = v; });
  if (foco) app.querySelector(`[data-a="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}
function pronto() { if (T.roda || T.anda) return false; return e.t === 'escolha' || e.t === 'erro' ? T.sel !== undefined : e.t === 'completar' ? !T.vagas.includes(null) : e.t === 'caminho' && !e.cod ? T.cmds.length > 0 : true; }
function falha(msg) {
  T.falhas++; T.pose = 'pensa'; T.fala = msg; T.bruto = '';
  if (e.id && !S.erros[e.id]) { S.erros[e.id] = 1; marcarErro(e.id); if (!T.revendo) { S.extra[e.chave] = S.fila.length; S.fila.push(e.chave); } guardarPasso(); if (!S.fase) salvar(); }
  desenhar();
}
function acerto(bruto) {
  T.ok = true; T.pose = 'festa'; T.fala = e.acerto; T.bruto = bruto || '';
  if (e.id && !S.erros[e.id] && T.revendo && !T.pistas) { marcarAcerto(e.id); salvar(); }
  if (e.id && T.pistas && !S.erros[e.id] && !T.revendo) { marcarErro(e.id); salvar(); }
  desenhar(); app.querySelector('.fala')?.scrollIntoView({ block: 'nearest' }); app.querySelector('[data-a=segue]')?.focus({ preventScroll: true });
}
const VEZ = ['Quase! Olhe com calma e tente de novo.', 'Ainda não. Que tal uma pista?', 'Está difícil? Toque em Pista que eu ajudo.'];
const quase = () => VEZ[Math.min(T.falhas, 2)];
const ACOES = {
  sair: () => S.jogo ? ir('jogo') : sairPartida(), tecla, comando,
  segue: () => { if (S.jogo) return seguirJogo(); S.pos++; guardarPasso(); etapa(); },
  outro: () => ajuda(true), pista: () => ajuda(false),
  marcar: i => { T.sel = +i; T.errou = undefined; desenhar(); },
  trocar: i => { i = +i; if (T.sel === undefined) T.sel = i; else { [T.ordem[i], T.ordem[T.sel]] = [T.ordem[T.sel], T.ordem[i]]; T.sel = undefined; } desenhar(); },
  por: c => { if (T.cmds.length >= e.max) { T.fala = `Cabem só ${e.max} ordens. Toque em uma para tirar.`; } else { const q = T.cur ?? T.cmds.length; T.cmds.splice(q, 0, c); T.cur = q + 1 < T.cmds.length ? q + 1 : undefined; } T.pos = null; T.pegas = null; T.bug = undefined; desenhar(); },
  tirar: i => { T.cmds.splice(+i, 1); T.cur = +i < T.cmds.length ? +i : undefined; T.pos = null; T.pegas = null; T.bug = undefined; desenhar(); },
  peca: i => { T.vagas[T.vagas.indexOf(null)] = +i; desenhar(); }, vaga: i => { T.vagas[+i] = null; desenhar(); },
  testar: () => TESTE[e.t](),
};
const TESTE = {
  escolha: () => T.sel === e.certo ? acerto() : (T.errou = T.sel, falha(quase())),
  erro: () => T.sel === e.certo ? acerto() : (T.errou = T.sel, falha(quase())),
  ordem: () => { T.sel = undefined; const i = T.ordem.findIndex((v, k) => e.itens[v] !== e.itens[k]); i < 0 ? acerto() : falha(`Quase! Olhe o passo ${i + 1}. Dá para fazer isso agora?`); },
  completar: () => { if (T.vagas.every((v, i) => e.pecas[v] === e.certo[i])) return acerto(); falha(quase()); },
  caminho: async () => {
    const t = T; let res = null;
    if (e.cod) {
      $('#cod')?.blur(); t.pos = null; t.pegas = null; t.bruto = '';
      if (!t.cod.trim()) { t.fala = 'Ainda não há código. Que tal começar com `direita()`?'; return desenhar(); }
      t.roda = true; t.fala = 'Lendo o seu código...'; desenhar();
      res = t.r = await py.rodar(t.cod, [], true); if (T !== t || !S) return; t.roda = false; res.jogo = true;
      if (res.tipo === 'falha') { t.fala = py.traduzir(res); return desenhar(); }
      if (res.tipo === 'pergunta') return falha('Por enquanto, vamos sem `input`. Ele chega na semana 3!');
      if (res.tipo !== 'ok') return falha(py.traduzir(res));
      const solto = t.cod.match(/^\s*(direita|esquerda|cima|baixo)\s*$/m);
      if (solto) return falha(`Faltaram os parênteses: escreva \`${solto[1]}()\`.`);
      if (!res.passos.length) return falha('Não saí do lugar! Escreva um comando, como `direita()`.');
      t.cmds = res.passos.map(q => q[0]); app.querySelector('.rola')?.scrollTo(0, 0);
    }
    const onde = i => res ? `linha ${res.passos[i][1]}` : `ordem ${i + 1}`;
    const r = andar(e, t.cmds), ritmo = S.jogo ? 260 : 380; Object.assign(t, { anda: true, pos: [...e.ini], bug: undefined, cur: undefined, pegas: new Set() });
    for (let i = 0; i < r.passos.length; i++) {
      t.agora = i; t.pos = r.passos[i]; (e.estrelas || []).forEach((q, k) => { if (q[0] === t.pos[0] && q[1] === t.pos[1]) t.pegas.add(k); });
      desenhar(); await pausa(ritmo); if (T !== t || !S) return;
    }
    if (r.bate !== undefined) { t.agora = undefined; t.bug = r.bate; desenhar(); await pausa(450); if (T !== t || !S) return; }
    t.anda = false; t.agora = undefined;
    if (r.ok && e.regra) { const c = e.regra(t.cod, res); if (c !== true) { falha(c); if (res.saida.trim()) { T.bruto = res.saida.trim().slice(0, 120); desenhar(); } return; } }
    if (r.ok) { if (S.jogo) { t.ganhou = estrelas(e, t.cmds.length); venceuNivel(S.jogo, t.ganhou); } return acerto(res?.saida.trim().slice(0, 120)); }
    falha(r.bate !== undefined ? `${r.por === 'fora' ? 'Opa, eu ia sair do tabuleiro' : 'Ai, bati na pedra'} na ${onde(r.bate)}!` : r.chegou ? 'Cheguei à maçã, mas ficou estrela para trás!' : e.cod ? 'Parei antes da maçã. Que linha está faltando ou com o número errado?' : 'Parei antes da maçã. Que ordem está faltando ou sobrando?');
  },
  codigo: async () => {
    const t = T; $('#cod')?.blur(); if (!t.cod.trim()) { t.fala = 'Ainda não há código. Escreva algo primeiro!'; return desenhar(); }
    t.roda = true; t.fala = 'Lendo o seu código...'; t.bruto = ''; desenhar();
    const r = await py.rodar(t.cod); if (T !== t || !S) return; t.roda = false; t.r = r;
    if (r.tipo === 'falha') { t.fala = py.traduzir(r); return desenhar(); }
    if (r.tipo === 'pergunta') return falha('Por enquanto, vamos sem `input`. Ele chega na semana 3!');
    if (r.tipo !== 'ok') return falha(py.traduzir(r));
    const c = e.confere(r, t.cod);
    if (c !== true) { falha(c); if (r.saida.trim()) { T.bruto = r.saida.trim().slice(0, 200); desenhar(); } return; }
    if (e.batiza) { const m = t.cod.match(/^\s*mascote\s*=\s*(["'])(.+?)\1/m); if (m) { E().mascote = m[2].trim().slice(0, 24); E().tsMasc = Date.now(); salvar(); } }
    if (e.programa) guardarPrograma('fase-' + e.id, e.programa, t.cod);
    acerto(r.saida.trim().slice(0, 400));
  },
};

// ---------- joguinho da maçã ----------
const feito = n => !!E().jogo.est[n];
const livre = m => !!E().feitas[MUNDOS[m].fase];
const vezDe = m => { for (let q = 1; q <= 10; q++) if (!feito(m * 10 + q)) return m * 10 + q; return 0; }; // próximo nível do mundo
function surpresa() { if (MUNDOS.some((_, m) => vezDe(m))) return 0; let n = TOTAL + 1; while (feito(n)) n++; return n; }
const podeJogar = n => feito(n) || (jogadasHoje() < POR_DIA && (n > TOTAL ? n === surpresa() : livre(mundoDe(n)) && vezDe(mundoDe(n)) === n));
function menuJogo() {
  const j = E().jogo, hj = jogadasHoje(), cheio = hj >= POR_DIA;
  const abertos = MUNDOS.map((_, m) => m).filter(livre), falta = abertos.filter(vezDe).sort((a, b) => b - a), n = falta.length ? vezDe(falta[0]) : surpresa();
  const prox = MUNDOS.findIndex((_, m) => !livre(m));
  const fala = !abertos.length ? 'Termine a fase 1 da trilha e venha brincar comigo!' : cheio ? 'Dez níveis hoje! Amanhã tem mais dez.' : !n ? 'Você fez todos os níveis abertos! Avance na trilha para abrir mais.' : hj ? 'Mais uma maçã?' : 'Estou com fome! Vamos?';
  const mundo = m => { const w = MUNDOS[m], ok = livre(m), vez = vezDe(m);
    return `<section class="card pilha"><div class="lin"><div style="min-width:0"><h2 class="sec">${w.nome}</h2><p class="mut s">${ok ? w.diz : 'Abre com a fase ' + w.fase + ' da trilha'}</p></div>${ok ? (vez ? '' : I.ok) : I.cadeado}</div>${ok ? `<div class="niveis">${[...Array(10)].map((_, q) => { const k = m * 10 + q + 1, est = j.est[k] || 0; return `<button data-a="nivel:${k}" class="${est ? 'feito' : k === vez ? 'vez' : ''}" ${podeJogar(k) ? '' : 'disabled'} aria-label="Nível ${k}${est ? ', ' + est + ' de 3 estrelas' : ''}">${k}<span aria-hidden="true">${est ? '★'.repeat(est) + '<u>' + '★'.repeat(3 - est) + '</u>' : ''}</span></button>`; }).join('')}</div>` : ''}</section>`; };
  // primeiro o que falta jogar (do mais novo para o mais antigo), depois o próximo a abrir e os completos
  const ordem = [...falta, ...(prox >= 0 ? [prox] : []), ...abertos.filter(m => !vezDe(m)).reverse(), ...MUNDOS.keys()].filter((x, i, a) => a.indexOf(x) === i);
  pintar(`<div class="tela f2"><main class="rola"><div class="lin"><h1 tabindex="-1" style="font-size:28px">Joguinho</h1><div class="fogo" role="img" aria-label="${hj} de ${POR_DIA} níveis novos hoje">${I.maca.replace('class="fr"', 'width="26" height="26"')}${hj} de ${POR_DIA}</div></div>
  <div class="fala">${mascote(cheio ? 'festa' : 'oi', 'vivo')}<div class="bolha">${fala}</div></div>
  ${cheio ? '' : n ? `<button class="btn" data-a="nivel:${n}">Jogar o nível ${n}</button>` : '<button class="btn" data-a="ir:trilha">Ir para a trilha</button>'}
  ${Object.keys(j.est).length ? '<p class="dica s">Os níveis feitos podem ser repetidos à vontade</p>' : ''}${ordem.map(mundo).join('')}</main>${nav()}</div>`, { ir, nivel: k => jogarNivel(+k) });
}
function jogarNivel(n) {
  if (!podeJogar(n)) return ir('jogo');
  prog = null; aba = 'jogo'; e = nivel(n); S = { jogo: n, fase: 0, fila: ['jogo'], pos: 0, erros: {}, extra: {} };
  T = { fala: e.fala, pose: 'pensa', falhas: 0, pistas: 0, ok: false, cmds: [...(e.cmds || [])], cod: e.inicio || '' }; if (e.cod) aquecer(); desenhar(true);
}
function seguirJogo() { const n = S.jogo + 1; if ((n % 10 !== 1 || n > TOTAL + 1) && podeJogar(n)) return jogarNivel(n); ir('jogo'); }

// ---------- ajuda ----------
function contexto() {
  const p = [`Etapa: ${e.titulo}. ${e.fala || ''} ${e.enunciado || ''}`];
  if (e.codigo) p.push('Código mostrado:\n' + e.codigo);
  if (e.t === 'escolha') p.push(`Opções: ${e.opcoes.join(' | ')}. Certa: ${e.opcoes[e.certo]}.` + (T.errou !== undefined ? ` Ela marcou: ${e.opcoes[T.errou]}.` : ''));
  if (e.t === 'erro') p.push(`Passos: ${e.itens.join(' | ')}. O errado é: ${e.itens[e.certo]}.`);
  if (e.t === 'ordem') p.push(`Ordem certa: ${e.itens.join(' > ')}. Ordem dela agora: ${T.ordem.map(i => e.itens[i]).join(' > ')}.`);
  if (e.t === 'completar') p.push(`Linha com espaços: ${e.partes.map(x => x ?? '___').join('')}. Peças certas, na ordem: ${e.certo.join('  ')}.`);
  if (e.t === 'caminho') p.push(`Tabuleiro ${e.w} por ${e.h}, mascote na coluna ${e.ini[0] + 1} linha ${e.ini[1] + 1}, maçã na coluna ${e.fim[0] + 1} linha ${e.fim[1] + 1}, pedras: ${e.pedras.map(q => `coluna ${q[0] + 1} linha ${q[1] + 1}`).join('; ') || 'nenhuma'}. ${e.cod ? `Ela escreve em Python com os comandos direita(), esquerda(), cima() e baixo(), que aceitam o número de casas. Pedido: ${e.fala}\nUma solução:\n${e.solucao}\nCódigo dela:\n<<<\n${T.cod.slice(0, 1500)}\n>>>` : `Ordens dela: ${T.cmds.map(c => SETA[c][0]).join(', ') || 'nenhuma'}.`}` + (e.estrelas?.length ? ` Antes da maçã precisa passar nas estrelas: ${e.estrelas.map(q => `coluna ${q[0] + 1} linha ${q[1] + 1}`).join('; ')}.` : '') + (e.sol ? ` Um caminho certo: ${e.sol.map(c => SETA[c][0]).join(', ')}. Máximo de ordens: ${e.max}.` : ''));
  if (e.t === 'codigo') p.push(`Uma solução possível:\n${e.solucao}\nCódigo dela:\n<<<\n${T.cod.slice(0, 1500)}\n>>>\n` + (T.r ? `Resultado: ${T.r.tipo === 'ok' ? 'mostrou ' + JSON.stringify(T.r.saida.slice(0, 300)) : T.r.detalhe}` : 'Ela ainda não rodou.'));
  return p.join('\n');
}
function ajuda(outro) {
  const usou = !outro; if (usou) T.pistas = Math.max(T.pistas, 1);
  const muito = !outro && T.falhas >= 3 && e.solucao;
  const ver = () => {
    const d = outro ? [e.outro] : e.dicas.slice(0, T.pistas);
    abrirFolha(`<h2>${outro ? 'De outro jeito' : 'Uma pista'}</h2>${d.map(x => `<div class="card">${rico(x)}</div>`).join('')}
    ${!outro && T.pistas < e.dicas.length ? '<button class="btn rosa" data-a="mais">Mais uma pista</button>' : ''}
    ${muito ? '<button class="btn claro" data-a="resp">Ver um jeito de fazer</button>' : ''}
    ${prof.temChave() ? `<div id="ia"></div><button class="btn claro" data-a="ia">Perguntar à professora</button>` : ''}<button class="btn" data-a="fechar">Voltar ao desafio</button>`, {
      mais: () => { T.pistas++; ver(); },
      resp: (_, b) => { b.outerHTML = `<pre class="cod">${esc(e.solucao)}</pre>`; },
      ia: async (_, b) => {
        b.disabled = true; b.textContent = 'Pensando...'; const quadro = $('#ia');
        try { const t = await prof.perguntar(contexto() + (outro ? '\nEla não entendeu esta explicação. Explique a ideia de outro jeito, com um exemplo novo do dia a dia.' : '\nEla pediu ajuda.'), outro || T.falhas >= 3); if (quadro.isConnected) quadro.innerHTML = `<div class="card" role="status">${rico(t)}</div>`; }
        catch (x) { if (quadro.isConnected) quadro.innerHTML = `<p class="erro" role="alert">${esc(x.message)}</p>`; }
        if (b.isConnected) { b.disabled = false; b.textContent = 'Perguntar de novo'; }
      },
    });
  };
  ver();
}

// ---------- fim ----------
function terminar() {
  const k = S.fase, f = FASES[k], novos = Object.keys(S.erros).length, st = E();
  st.dias[dia()] = (st.dias[dia()] || 0) + 1;
  if (k) { const x = st.feitas[k]; st.feitas[k] = { em: x?.em || dia(), vezes: (x?.vezes || 0) + 1 }; st.passo = null; st.tsPasso = Date.now(); }
  S = null; salvar(); const seq = sequencia(), prox = proximaFase();
  const cor = ['#FFC24B', '#F0659D', '#FFFFFF', '#9B8AF0', '#35B58A'];
  pintar(`<div class="tela f3">${[...Array(26)].map((_, i) => `<i class="conf" style="left:${(i * 37) % 100}%;background:${cor[i % 5]};animation-delay:${(i % 9) * .13}s"></i>`).join('')}<main class="rola"><div style="text-align:center;color:#fff;padding-top:8px"><h1 tabindex="-1" style="font-size:clamp(28px,9vw,36px);line-height:1.2">Você conseguiu!</h1><p style="font-size:17px;font-weight:700">${k ? NOMES[k] : 'Revisão do dia'}</p></div>
  <div style="width:min(250px,62vw);margin:0 auto">${mascote('festa', 'vivo')}</div>
  <div class="card pilha"><div style="display:flex;align-items:center;justify-content:center;gap:8px;font:700 23px var(--fd)">${I.fogo}${seq} ${seq === 1 ? 'dia' : 'dias em seguida'}</div><div class="dias">${semana().map(d => `<div>${d.l}<i class="${d.feito ? 'ok' : ''}">${d.feito ? '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Feito"><path d="M3.500 9.500L7.500 13.500L14.500 5"/></svg>' : ''}</i></div>`).join('')}</div></div>
  <div class="card"><span class="mut s">${k ? 'Hoje você aprendeu' : 'Muito bem'}</span><p style="font-size:18px;font-weight:800">${k ? rico(f.aprendeu) : 'O que é difícil fica fácil quando volta'}</p>${novos ? `<p class="mut s" style="margin-top:6px">${novos === 1 ? 'Um desafio volta' : novos + ' desafios voltam'} amanhã, para fixar.</p>` : ''}</div></main>
  <div class="pe"><button class="btn" data-a="ir:trilha">Ver a trilha</button>${k && prox === k + 1 && prox <= ULTIMA ? `<button class="btn claro" data-a="jogar:${prox}">Jogar a próxima</button>` : ''}</div></div>`, { ir, jogar: n => iniciar(+n) });
}

// ---------- programas ----------
function guardarPrograma(id, t, c) { E().programas[id] = { t, c, ts: Date.now() }; salvar(); }
function programas() {
  const l = Object.entries(E().programas).filter(([, p]) => !p.fora).sort((a, b) => b[1].ts - a[1].ts), cor = ['#EAE5FF', '#FFE1EC', '#FFF1D2', '#D6F3E6'];
  pintar(`<div class="tela f2"><main class="rola"><h1 tabindex="-1" style="font-size:28px">Meus programas</h1>
  ${l.length ? `<div class="lista">${l.map(([id, p], i) => `<button class="card item" data-a="abrir:${esc(id)}"><div class="sel" style="background:${cor[i % 4]}">${svg('<path d="M8 7L3 12L8 17M16 7L21 12L16 17"/>', 'width="22" height="22"')}</div><div><b>${esc(p.t)}</b><span class="s mut">${p.c.split('\n').length} ${p.c.split('\n').length === 1 ? 'linha' : 'linhas'}, ${new Date(p.ts).toLocaleDateString('pt-BR')}</span></div>${I.seta}</button>`).join('')}</div>` : `<div class="fala">${mascote('oi')}<div class="bolha">Aqui ficam os programas que você criar. O primeiro nasce na fase 4, mas você já pode inventar!</div></div>`}
  <button class="btn" data-a="novo">Inventar um programa</button></main>${nav()}</div>`, { ir, abrir: id => abrirPrograma(id), novo: () => abrirPrograma('p' + Date.now()) });
}
function abrirPrograma(id) {
  const p = E().programas[id] || { t: 'Meu programa', c: '' }; prog = { id, t: p.t, c: p.c, resp: [], fala: 'Escreva e toque em Rodar!', pose: 'oi', bruto: '' }; aquecer(); telaPrograma(true);
}
function telaPrograma(novo) {
  const g = prog;
  pintar(`<div class="tela f2"><main class="rola"><div class="barra"><button class="fecha" data-a="volta" aria-label="Voltar">${svg('<path d="M15 5L8 12L15 19"/>', 'width="22" height="22"')}</button><h1 class="tit" tabindex="-1" style="flex:1;overflow:hidden;text-overflow:ellipsis;font-size:24px">${esc(g.t)}</h1><button class="peq" data-a="mais" style="padding:0 16px">Editar</button></div>${editor(g.c, 6)}
  <div class="fala some">${mascote(g.pose)}<div class="bolha" role="status">${g.bruto ? `<b style="white-space:pre-wrap;font-size:18px">${esc(g.bruto)}</b>${g.fala ? '<br>' : ''}` : ''}${rico(g.fala)}</div></div>
  ${g.quer !== undefined ? `<form class="card some" id="fr"><label class="campo">${esc(g.quer || 'Sua resposta')}<input id="resp" autocomplete="off"></label><button class="peq">Responder</button></form>` : ''}</main><div class="pe"><button class="btn" data-a="rodar" ${g.roda ? 'disabled' : ''}>${g.roda ? 'Rodando...' : 'Rodar'}</button></div></div>`,
  { tecla, volta: () => ir('programas'), rodar: () => { g.resp = []; rodarPrograma(); }, mais: opcoesPrograma }, novo);
  ligarEditor(v => { g.c = v; clearTimeout(g.rel); g.rel = setTimeout(() => { if (v.trim()) guardarPrograma(g.id, g.t, v); }, 600); });
  const f = $('#fr'); if (f) { f.onsubmit = ev => { ev.preventDefault(); g.resp.push($('#resp').value); rodarPrograma(); }; $('#resp').focus(); }
}
async function rodarPrograma() {
  const g = prog; $('#cod')?.blur(); if (!g.c.trim()) { g.fala = 'Ainda não há código. Que tal começar com `print`?'; return telaPrograma(); }
  guardarPrograma(g.id, g.t, g.c); g.roda = true; g.quer = undefined; telaPrograma();
  const r = await py.rodar(g.c, g.resp); if (prog !== g) return; g.roda = false; g.bruto = r.saida.trim().slice(0, 1500);
  if (r.tipo === 'pergunta') { g.quer = r.detalhe; g.pose = 'pensa'; g.fala = 'Estou esperando a sua resposta.'; }
  else if (r.tipo === 'ok') { g.pose = 'festa'; g.fala = g.bruto ? '' : 'Rodou! Mas não mostrou nada na tela.'; } else { g.pose = 'pensa'; g.fala = py.traduzir(r); }
  telaPrograma(); app.querySelector(g.quer !== undefined ? '#fr' : '.fala')?.scrollIntoView({ block: 'nearest' });
}
function opcoesPrograma() {
  const g = prog;
  abrirFolha(`<h2>Editar programa</h2><form id="ft"><label class="campo">Nome<input id="tit" maxlength="40" value="${esc(g.t)}"></label><button class="btn">Salvar nome</button></form><button class="btn rosa" data-a="apagar">Apagar programa</button><button class="btn claro" data-a="fechar">Fechar</button>`, {
    apagar: (_, b) => { if (!b.dataset.sim) { b.dataset.sim = 1; b.textContent = 'Toque de novo para apagar'; return; } clearTimeout(g.rel); E().programas[g.id] = { t: '', c: '', fora: 1, ts: Date.now() }; salvar(); fechar(); ir('programas'); } });
  $('#ft').onsubmit = ev => { ev.preventDefault(); g.t = $('#tit').value.trim() || g.t; guardarPrograma(g.id, g.t, g.c); fechar(); telaPrograma(); };
}

// ---------- chave da professora ----------
const SITE_CHAVE = 'https://aistudio.google.com/apikey';
const TIRAR = '<button class="peq" data-a="semchave" style="background:#FFE7F0;color:#7A2450">Apagar a chave</button>';
const SENHA = '<form id="fs"><label class="campo">Senha da conta<input id="senha2" type="password" autocomplete="current-password" required></label><p id="ek" class="erro" role="alert"></p><button class="btn">Ligar à minha conta</button></form>';
const colar = () => '<form id="fk"><label class="campo">Chave do Gemini<input id="chave" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>' + (cofre.temSegredo() ? '' : '<label class="campo">Senha da conta<input id="senha3" type="password" autocomplete="current-password" required></label>') + '<p id="ek" class="erro" role="alert"></p><button class="btn">Salvar chave</button></form>';
function cartaoChave() {
  const s = cofre.situacao(), resta = `Restam ${prof.restam()} de ${prof.LIMITE} perguntas hoje.`, criar = '<button class="peq" data-a="guia">Como crio a minha?</button>';
  if (s === 'pronta') return `<p class="bom">Chave ligada à sua conta.</p><p class="mut">${resta} Ela fica criptografada e volta sozinha quando você entra.</p>${TIRAR}`;
  if (s === 'solta') return `<p class="bom">A professora está funcionando.</p><p class="mut">${resta} Falta um passo: confirme a senha para criptografar a chave e ligar à sua conta.</p>${SENHA}${TIRAR}`;
  if (s === 'trancada') return `<p class="mut">Sua chave está guardada na conta. Confirme a senha para usar neste aparelho. Se você trocou a senha, use a nova.</p>${SENHA}${TIRAR}`;
  if (s === 'perdida') return `<p class="mut">Sua senha mudou, e a chave antiga não abre mais. É uma proteção. Cole a chave outra vez ou crie uma nova.</p>${colar()}${criar}`;
  return `<p class="mut">A professora explica do seu jeito quando você trava. Para isso, ela usa uma chave grátis do Google, que é só sua.</p>${criar}${colar()}`;
}
function guiaChave() {
  const passo = (n, t, x) => `<li><i>${n}</i><div><b>${t}</b><span>${x}</span></div></li>`;
  abrirFolha(`<h2>Criar a minha chave</h2><p>Leva uns 3 minutos e não precisa de cartão.</p><ol class="guia">
  ${passo(1, 'Abra o site do Google', 'Use o botão roxo aqui embaixo e entre com o seu Gmail.')}
  ${passo(2, 'Aceite os termos', 'Só aparece na primeira vez. O Google pode já criar uma chave para você.')}
  ${passo(3, 'Toque em Create API key', 'Quer dizer “criar chave”. Se pedir um nome, escreva Passinho.')}
  ${passo(4, 'Copie a chave', 'É um texto comprido, de letras e números. Toque em copiar.')}
  ${passo(5, 'Volte e cole aqui', 'Cole em Chave do Gemini e toque em Salvar chave.')}</ol>
  <div class="card"><b>Cuide dela como uma senha</b><br>Não mande para ninguém, nem por mensagem. Se o site oferecer plano pago ou pedir cartão, não aceite: a parte grátis basta.</div>
  <a class="btn elo" href="${SITE_CHAVE}" target="_blank" rel="noopener noreferrer">Abrir o site do Google</a><button class="btn claro" data-a="fechar">Já tenho a chave</button>`);
}

// ---------- ajustes ----------
function ajustes(novo) {
  const c = nuvem.conta(); if (!c) return entrada();
  pintar(`<div class="tela f2"><main class="rola"><h1 tabindex="-1" style="font-size:28px">Ajustes</h1>
  <section class="card pilha"><h2 class="sec">Conta na nuvem</h2><p style="overflow-wrap:anywhere"><b>${esc(c.email)}</b></p><p class="mut" id="sit" role="status">${esc(nuvem.situacao())}</p><button class="peq" data-a="sinc">Sincronizar agora</button><button class="peq" data-a="sair" style="background:#FFE7F0;color:#7A2450">Sair da conta</button></section>
  <section class="card pilha"><h2 class="sec">Professora IA</h2>${cartaoChave()}</section>
  <section class="card"><form id="fn"><h2 class="sec">Nomes</h2><label class="campo">O seu<input id="n1" maxlength="24" value="${esc(E().nome)}"></label><label class="campo">O da mascote<input id="n2" maxlength="24" value="${esc(E().mascote)}" placeholder="Você escolhe na fase 5"></label><button class="peq">Salvar nomes</button><p id="en" class="bom" role="status"></p></form></section>
  <p class="dica s">Passinho ${VERSAO}</p></main>${nav()}</div>`, {
    ir, sinc: () => { const p = nuvem.sincronizar(); $('#sit').textContent = nuvem.situacao(); return p; },
    sair: () => abrirFolha(`<h2>Sair da conta?</h2><p>Guardo tudo na sua conta e limpo este aparelho. Quando você entrar de novo, volta tudo.</p>${cofre.situacao() === 'solta' ? '<label class="campo">Confirme a senha para guardar a chave<input id="senha4" type="password" autocomplete="current-password"></label>' : ''}<p id="es" class="erro" role="alert"></p><button class="btn rosa" data-a="sim">Sair da conta</button><button class="btn claro" data-a="fechar">Ficar</button>`, { sim: async (_, b) => { b.disabled = true; b.textContent = 'Guardando tudo...'; try { if ($('#senha4')) { if (!$('#senha4').value) throw new Error('Escreva a senha da conta.'); await nuvem.confirmar($('#senha4').value); } await nuvem.sair(); entrada(); } catch (x) { if (b.isConnected) { $('#es').textContent = x.message; b.disabled = false; b.textContent = 'Sair da conta'; } } } }), guia: guiaChave,
    semchave: () => abrirFolha(`<h2>Apagar a chave?</h2><p>Ela sai da sua conta e de todos os aparelhos. Para usar a professora de novo, você vai precisar colar uma chave.</p><button class="btn rosa" data-a="sim">Apagar a chave</button><button class="btn claro" data-a="fechar">Ficar com ela</button>`, { sim: () => { prof.tirarChave(); fechar(); ajustes(); } }) }, novo !== false);
  const ligar = (id, f) => { const x = $(id); if (x) x.onsubmit = async ev => { ev.preventDefault(); const b = x.querySelector('button'), t = b.textContent; b.disabled = true; b.textContent = 'Um momento...'; await f(); if (b.isConnected) { b.disabled = false; b.textContent = t; } }; };
  ligar('#fk', async () => { $('#ek').textContent = ''; try { const k = $('#chave').value; if ($('#senha3')) await nuvem.confirmar($('#senha3').value); await prof.salvarChave(k); ajustes(); } catch (x) { if ($('#ek')) $('#ek').textContent = x.message; } });
  ligar('#fs', async () => { $('#ek').textContent = ''; try { await nuvem.confirmar($('#senha2').value); ajustes(); } catch (x) { if ($('#ek')) $('#ek').textContent = x.message; } });
  ligar('#fn', async () => { const a = $('#n1').value.trim(), b = $('#n2').value.trim(), s = E(); if (a && a !== s.nome) { s.nome = a; s.tsNome = Date.now(); } if (b !== s.mascote) { s.mascote = b; s.tsMasc = Date.now(); } salvar(); $('#en').textContent = 'Nomes salvos!'; });
}

// ---------- ligação geral ----------
nuvem.aoSincronizar(novo => {
  if (!nuvem.conta()) { if (!$('#mail')) { if (S) guardarPasso(); entrada(nuvem.situacao()); } return; }
  const s = $('#sit'); if (s) s.textContent = nuvem.situacao();
  const digitando = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
  if (!E().nome || S || prog || digitando || folha.innerHTML) return;
  if (novo && (aba === 'hoje' || aba === 'trilha' || aba === 'programas') && app.querySelector('.nav')) TELAS[aba](); else if (aba === 'ajustes' && novo) ajustes(false);
});
const vv = window.visualViewport; // a tela encolhe junto com o teclado do iPhone
if (vv) { const f = () => { const k = innerHeight - vv.height > 120; document.documentElement.style.setProperty('--alt', k ? vv.height + 'px' : '100dvh'); if (k) scrollTo(0, 0); }; vv.addEventListener('resize', f); }
addEventListener('pagehide', () => nuvem.conta() && guardarPasso());
// No ícone da tela inicial, o iPhone às vezes já desconta a barra: evita somar o espaço de baixo duas vezes.
if (navigator.standalone && screen.height - innerHeight > 20 && innerHeight > innerWidth) document.documentElement.style.setProperty('--sb', '0px');
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S && !prog && !folha.innerHTML && aba === 'hoje' && nuvem.conta() && E().nome && app.querySelector('.nav')) hoje(); });
await cofre.carregar();
abrirApp();
if (nuvem.conta()) nuvem.sincronizar();
// saiu ou trocou de conta em outra aba: recarrega esta, para uma conta nunca gravar na outra
addEventListener('storage', ev => {
  if (ev.key !== 'passinho.nuvem' || !nuvem.conta()) return;
  let e = ''; try { e = JSON.parse(ev.newValue)?.email || ''; } catch {}
  if (e !== nuvem.conta().email) location.reload();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
