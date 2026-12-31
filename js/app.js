import { FASES, SEMANAS, MESES, NOMES, ULTIMA, ETAPA } from './fases.js';
import { E, salvar, dia, sequencia, semana, proximaFase, jogadasHoje, venceuNivel } from './estado.js';
import { MUNDOS, POR_DIA, TOTAL, mundoDe, nivel, andar, menor, estrelas } from './jogo.js';
import { ASSUNTOS, DA_FASE, DEGRAUS, EXTRA, PROGRAMINHAS, problema, parecido, entender, fechar as fecho, palpitar } from './assuntos.js';
import * as met from './metodo.js';
import { cena, tocarData } from './cena.js';
import * as nuvem from './nuvem.js';
import * as prof from './professora.js';
import * as cofre from './cofre.js';
import * as py from './python.js';
import { mascote } from './mascote.js';
// Ninguém pode pôr o Passinho dentro de outra página para enganar os toques.
if (self !== top) { document.body.textContent = 'Abra o Passinho direto no endereço dele.'; throw new Error('dentro de outra página'); }
const VERSAO = '1.9.0';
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
  pintar(`<main class="tela f1"><form class="rola" id="fl" style="justify-content:center"><div style="width:min(210px,54vw);margin:auto auto 0">${mascote('oi', 'vivo')}</div>
  <h1 tabindex="-1" style="text-align:center">Passinho</h1>
  <div class="card pilha"><label class="campo">E-mail<input id="mail" type="email" autocomplete="username" autocapitalize="off" required></label><label class="campo">Senha<input id="senha" type="password" autocomplete="current-password" required></label><p id="el" class="erro" role="alert">${esc(msg)}</p></div>
  <button class="btn">Entrar</button><button type="button" class="peq" data-a="esqueci" style="margin:0 auto auto;background:none">Esqueci a senha</button></form></main>`, {
    esqueci: async (_, b) => { const m = $('#mail').value.trim(), l = $('#el'); if (!m) { l.textContent = 'Escreva o seu e-mail primeiro.'; return; } b.disabled = true; try { await nuvem.esqueci(m); l.textContent = 'Se esse e-mail tiver conta, vai chegar um link. A senha nova é criada no Traço e vale nos dois.'; } catch { l.textContent = 'Sem internet agora. Tente de novo.'; } b.disabled = false; } }, false);
  $('#fl').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#fl .btn'), l = $('#el'); b.disabled = true; b.textContent = 'Entrando...'; l.textContent = '';
    try { await nuvem.entrar($('#mail').value, $('#senha').value); abrirApp(); } catch (x) { if (l.isConnected) { l.textContent = x.message; b.disabled = false; b.textContent = 'Entrar'; } }
  };
}
function abrirApp() { if (!nuvem.conta()) return entrada(); if (met.preparar()) salvar(); E().nome ? ir('hoje') : comeco(); }
function comeco() {
  pintar(`<main class="tela f1"><form class="rola" id="fn" style="justify-content:center"><div style="width:min(250px,64vw);margin:auto auto 0">${mascote('oi', 'vivo')}</div>
  <h1 tabindex="-1" style="text-align:center">Oi! Vamos brincar?</h1><p style="text-align:center">Vou te ensinar Python desde o comecinho, um passinho por dia.</p>
  <label class="campo card">Como posso te chamar?<input id="nome" maxlength="24" autocomplete="given-name" required></label>
  <button class="btn" style="margin-bottom:auto">Começar</button></form></main>`, {}, false);
  $('#fn').onsubmit = e => { e.preventDefault(); const n = $('#nome').value.trim(); if (!n) return; Object.assign(E(), { nome: n, tsNome: Date.now() }); salvar(); ir('hoje'); };
}

// ---------- hoje ----------
function hoje() {
  const n = proximaFase(), tem = n <= ULTIMA, rev = met.devidos().length, seq = sequencia(), fez = E().dias[dia()], sem = Math.min(3, Math.floor((n - 1) / 7)), alvo = met.foco();
  const fala = fez ? (tem ? 'Já valeu o dia! Quer mais?' : 'Já valeu o dia! Descanse ou treine mais.') : seq ? 'Só um passinho!' : 'Vamos dar o primeiro?';
  const meio = E().passo?.fase === n && tem, des = met.desafio(), pr = met.programinha(), re = met.refazer();
  const linha = (acao, cor, icone, t, x, fim) => `<button class="item" data-a="${acao}"><div class="sel" style="background:${cor}">${icone}</div><div><b>${t}</b><span class="det">${x}</span></div>${fim || I.seta}</button>`;
  const fase = (k, cor) => { const f = E().feitas[k]; return linha('fase:' + k, cor, k, NOMES[k], f ? 'Feita' : k > ULTIMA ? 'Chega em breve' : 'Abre depois da fase ' + (k - 1), f ? I.ok : I.cadeado); };
  const ic = d => svg(d, 'width="24" height="24"'), data = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const mais = [tem && alvo ? linha('treinar', '#EAE5FF', ic('<path d="M4 12H7M17 12H20M7 7V17M17 7V17M7 12H17"/>'), 'Treinar', ASSUNTOS[alvo].nome) : '',
    pr ? linha('programinha', '#FFF1D2', ic('<path d="M8 7L3 12L8 17M16 7L21 12L16 17"/>'), pr.nome, E().prontos[pr.id]?.passo ? 'Continue de onde parou' : 'Um programinha seu, em partes') : '',
    re ? linha('refazer', '#FFF1D2', ic('<path d="M19 12A7 7 0 1 1 17 7M18 3V8H13"/>'), 'Refazer de cabeça', `${re.nome}, um mês depois`) : '',
    des.ha ? linha('desafio', '#FFE1EC', ic('<path d="M12 4L14.500 9.500L20 10L16 14L17 20L12 17L7 20L8 14L4 10L9.500 9.500Z"/>'), 'Desafio da semana', 'Sem pista e sem IA') : '',
    alvo ? linha('quadro', '#D6F3E6', ic('<path d="M5 19V13M12 19V5M19 19V9"/>'), 'Como estou', 'O que já faço sozinha') : ''].join('');
  pintar(`<div class="tela casa"><main class="rola"><div class="quando"><span>${esc(E().nome)}</span><button data-a="data">${data}</button></div>
  <section class="palco">${cena(fez ? 'festa' : 'oi')}<div class="estudo"><p class="det">${tem ? `Fase ${n}. ` : ''}${fala}</p><h1 tabindex="-1">${tem ? NOMES[n] : 'Treino de hoje'}</h1>
  ${tem ? `<div class="sete" role="img" aria-label="${(n - 1) % 7} de 7 fases da semana">${[...Array(7)].map((_, i) => `<i class="${E().feitas[sem * 7 + i + 1] ? 'ok' : ''}"></i>`).join('')}</div>` : `<p>${ASSUNTOS[alvo].nome}</p>`}
  <div class="lin"><span class="tempo"><b>8</b> min</span><button class="btn curto" data-a="${tem ? 'jogar:' + n : 'treinar'}">${meio ? 'Continuar' : !tem && fez ? 'Treinar mais' : 'Começar'}</button></div></div></section>
  <div class="placar"><button data-a="revisar" ${rev ? '' : 'disabled'}><b>${rev}</b><span>para revisar</span></button><div><b>${seq}</b><span>${seq === 1 ? 'dia' : 'dias'} em seguida</span></div><div><b>${Object.keys(E().feitas).length}</b><span>fases feitas</span></div></div>
  <button class="card progresso" data-a="progresso"><span class="lin"><b class="nome">Progresso</b>${I.seta}</span><span class="semana">${semana().map(d => `<span>${d.l}<i class="${d.feito ? 'ok' : ''} ${d.hoje ? 'agora' : ''}">${+d.d.slice(8)}</i></span>`).join('')}</span><span class="so-leitor">${semana().filter(d => d.feito).length} dias feitos nesta semana</span></button>
  ${mais ? `<div class="grupo">${mais}</div>` : ''}
  <h2 class="sec">Sua trilha</h2><div class="grupo">${n > 1 ? fase(n - 1, '#D6F3E6') : ''}${n < 28 ? fase(n + (tem ? 1 : 0), '#FFE1EC') : ''}</div></main>${nav()}</div>`,
  { ir, data: tocarData, jogar: k => iniciar(+k), revisar, treinar, programinha: () => fazerPrograminha(pr), refazer: () => abrirPartida({ refaz: re.id, fila: [re.refazer] }), desafio: desafiar, quadro, progresso: () => progresso(), fase: k => espiar(+k) });
}
// Calendário: os dias feitos e o que ela fez em cada um. Só lê o que já está guardado.
function feitoNoDia(d) {
  const s = E(), h = s.hist[d], q = s.dias[d] || 0, sinal = '<path d="M4 12H7M17 12H20M7 7V17M17 7V17M7 12H17"/>', cod = '<path d="M8 7L3 12L8 17M16 7L21 12L16 17"/>', ic = x => svg(x, 'width="24" height="24"');
  const l = [...Object.keys(s.feitas).filter(k => s.feitas[k].em === d).map(k => ['#D6F3E6', k, NOMES[k], `Fase ${k} da trilha`]), ...PROGRAMINHAS.filter(p => s.prontos[p.id]?.em === d).map(p => ['#FFF1D2', ic(cod), p.nome, 'Programinha pronto'])];
  if (h?.[1]) l.push(['#EAE5FF', ic(sinal), `${h[1]} ${h[1] === 1 ? 'exercício' : 'exercícios'}`, `${h[0]} sem ajuda`]);
  if (q > l.length || !l.length) l.push(['#FFE1EC', I.certo.replace('<svg', '<svg width="24" height="24"'), q === 1 ? '1 estudo terminado' : `${q} estudos terminados`, 'Fases, treinos e revisões']);
  return l.map(([c, i, t, x]) => `<div class="item"><div class="sel" style="background:${c}">${i}</div><div><b>${t}</b><span class="det">${x}</span></div></div>`).join('');
}
function progresso(mes = dia().slice(0, 7), sel, foco = true) {
  const s = E(), feitos = Object.keys(s.dias).filter(d => s.dias[d]).sort(), hj = dia(), [ano, m] = mes.split('-').map(Number), prim = new Date(ano, m - 1, 1, 12), nome = prim.toLocaleDateString('pt-BR', { month: 'long' }), outro = n => dia(new Date(ano, m - 1 + n, 1, 12)).slice(0, 7);
  const doMes = feitos.filter(d => d.startsWith(mes)), ha = feitos[0]?.slice(0, 7) < mes, vai = mes < hj.slice(0, 7); sel = doMes.includes(sel) ? sel : doMes.at(-1);
  const cel = [...Array((prim.getDay() + 6) % 7).fill('<span></span>'), ...Array.from({ length: new Date(ano, m, 0).getDate() }, (_, i) => { const d = `${mes}-${String(i + 1).padStart(2, '0')}`, ok = doMes.includes(d), c = `${ok ? 'ok' : ''} ${d === hj ? 'agora' : ''}`; return ok ? `<button data-a="dia:${d}" aria-pressed="${d === sel}" aria-label="${i + 1} de ${nome}, feito"><i class="${c}">${i + 1}</i></button>` : `<span><i class="${c}">${i + 1}</i></span>`; })].join('');
  const vira = (n, pode, d, r) => `<button class="vira" data-a="mes:${outro(n)}" aria-label="${r}" ${pode ? '' : 'disabled'}>${svg(d, 'width="22" height="22"')}</button>`;
  pintar(`<div class="tela f2"><main class="rola"><div class="barra"><button class="fecha" data-a="ir:hoje" aria-label="Voltar">${svg('<path d="M15 5L8 12L15 19"/>', 'width="22" height="22"')}</button><h1 class="tit" tabindex="-1">Progresso</h1></div>
  <section class="card pilha"><div class="lin">${vira(-1, ha, '<path d="M15 5L8 12L15 19"/>', 'Mês anterior')}<div class="mes"><h2 class="sec">${nome[0].toUpperCase() + nome.slice(1)} de ${ano}</h2><span class="det">${doMes.length ? doMes.length + (doMes.length === 1 ? ' dia feito' : ' dias feitos') : 'Nenhum dia feito ainda'}</span></div>${vira(1, vai, '<path d="M9 5L16 12L9 19"/>', 'Próximo mês')}</div>
  <div class="mesada"><div class="letras" aria-hidden="true">${[...'STQQSSD'].map(l => `<span>${l}</span>`).join('')}</div><div class="calendario">${cel}</div></div></section>
  ${sel ? `<h2 class="sec">${sel === hj ? 'Hoje' : new Date(sel + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</h2><div class="grupo">${feitoNoDia(sel)}</div>` : `<p class="dica">Os dias em que você estudar ficam pintados aqui.</p>`}
  ${met.foco() ? '<button class="btn claro" data-a="quadro">Como estou</button>' : ''}</main>${nav()}</div>`, { ir, quadro, mes: x => progresso(x, '', false), dia: d => { const r = $('main.rola').scrollTop; progresso(mes, d, false); $('main.rola').scrollTop = r; $(`[data-a="dia:${d}"]`)?.focus({ preventScroll: true }); } }, foco);
}
// Faço sozinha, faço com ajuda e ainda não, comparado com a semana anterior.
function quadro() {
  const antes = met.semanaPassada(), l = met.abertos(), des = met.desafio(), T3 = [['Faço sozinha', 2, '#1F7F63'], ['Faço com ajuda', 1, '#6C57DA'], ['Ainda não', 0, '#A3591A']];
  const item = k => { const a = E().assuntos[k], v = met.nivelDe(a), p = antes?.[k], dif = !antes ? '' : p === undefined ? 'Novo' : v > p ? 'Subiu' : v < p ? 'Vamos reforçar' : 'Igual';
    return `<div class="card pilha" style="gap:8px"><div class="lin"><b>${ASSUNTOS[k].nome}</b>${a.frio ? '<span class="s" style="color:#A8244F;font-weight:700">Friozinho</span>' : dif ? `<span class="s mut">${dif}</span>` : ''}</div><div class="sete" role="img" aria-label="Degrau ${a.d} de 7">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i < a.d || met.aprendido(a) ? 'ok' : ''}"></i>`).join('')}</div><span class="s mut">${met.aprendido(a) ? 'Aprendido! Volta em ' + new Date(a.em + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) : met.estagio(a) + '. Agora: ' + DEGRAUS[a.d].toLowerCase()}</span></div>`; };
  const conta = f => T3.map(([, v]) => Object.values(f).filter(x => x === v).length), hj = conta(Object.fromEntries(l.map(k => [k, met.nivelDe(E().assuntos[k])]))), an = antes && conta(antes);
  pintar(`<div class="tela f2"><main class="rola"><div class="barra"><button class="fecha" data-a="ir:hoje" aria-label="Voltar">${svg('<path d="M15 5L8 12L15 19"/>', 'width="22" height="22"')}</button><h1 class="tit" tabindex="-1">Como estou</h1></div>
  <div class="tres">${T3.map(([t, , c], i) => `<div class="card mini"><b style="color:${c}">${hj[i]}</b><span>${t}</span>${an ? `<span class="s">antes: ${an[i]}</span>` : ''}</div>`).join('')}</div>
  <p class="dica s">${an ? 'Comparado com a semana passada' : 'Na semana que vem, aparece aqui a comparação'}</p>
  ${des.feito ? `<div class="card"><b>Desafio da semana</b><br><span class="mut">Você acertou ${des.feito.c} de ${des.feito.t} sem ajuda nenhuma.</span></div>` : ''}
  ${T3.map(([t, v]) => { const q = l.filter(k => met.nivelDe(E().assuntos[k]) === v); return q.length ? `<h2 class="sec">${t}</h2><div class="lista">${q.map(item).join('')}</div>` : ''; }).join('')}
  <p class="dica s">Aprendido é quando você faz sozinha em 3 dias diferentes.</p></main>${nav()}</div>`, { ir });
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
    return `<section><div class="uni" style="background:${CORES[u]}"><h2>${s.nome}</h2><p>Semana ${u + 1}${u * 7 >= ULTIMA ? ', chega em breve' : ''}</p></div><div class="trilha" style="height:${P * 7 + 10}px;margin-top:24px"><svg class="cam" viewBox="0 0 320 ${P * 7 + 10}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#E0D6F5" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/></svg>${nos}</div></section>`;
  }).join('');
  pintar(`<div class="tela f2"><header class="cab"><h1 tabindex="-1">Sua trilha</h1><div class="fogo" role="img" aria-label="${sequencia()} dias em seguida">${I.fogo}${sequencia()}</div></header><main class="rola" style="padding-top:8px">${uni}<section class="lista"><h2 class="sec">Depois da sua base</h2>${MESES.map(([m, t]) => `<div class="card lin"><b>${m}</b><span class="mut">${t}</span></div>`).join('')}</section></main>${nav()}</div>`, { ir, fase: k => espiar(+k) });
  const alvo = app.querySelector('.atual') || [...app.querySelectorAll('.feita')].pop();
  if (alvo && n > 2) alvo.scrollIntoView({ block: 'center' });
}
function espiar(k) {
  const f = FASES[k], feita = E().feitas[k], n = proximaFase();
  const txt = feita ? 'Você aprendeu: ' + f.aprendeu + '.' : !f ? 'Você chegou antes de mim! Esta fase ainda não existe. Enquanto isso, o Treino de hoje continua com problemas novos.' : k === n ? 'Você vai aprender: ' + f.aprendeu + '.' : `Ela abre quando você terminar a fase ${k - 1}.`;
  abrirFolha(`<h2>${NOMES[k]}</h2><p>${rico(txt)}</p>${feita || (f && k === n) ? `<button class="btn" data-a="vai">${feita ? 'Jogar de novo' : E().passo?.fase === k ? 'Continuar' : 'Começar'}</button>` : ''}<button class="btn claro" data-a="fechar">Fechar</button>`, { vai: () => { fechar(); iniciar(k); } });
}

// ---------- partida ----------
function aquecer() { navigator.serviceWorker?.controller?.postMessage('python'); py.abrir().catch(() => {}); }
const sorteio = () => 1 + Math.floor(Math.random() * 999999);
// Nomes das etapas. q: problema já sorteado, l: lembrar, t: treinar, s: semana, p: palpite, n: entender, x: explicar.
const existe = c => !!(ETAPA[c] || EXTRA[c] || (/^[qltspnx]:/.test(c) && ASSUNTOS[c.split(':')[1]]));
function achar(c) {
  if (ETAPA[c]) return ETAPA[c]; if (EXTRA[c]) return EXTRA[c];
  const [t, k, x, y, z, m] = c.split(':');
  if (t === 'n') return { ...entender(k, +x), chave: c }; if (t === 'x') return { ...fecho(k, +x), chave: c }; if (t === 'p') return { ...palpitar(k, +x, +y), chave: c };
  return { ...problema(k, +x, +y, +z), chave: c, modo: m };
}
// O degrau só é escolhido na hora: assim cada problema já segue o que aconteceu no anterior.
function sortear(c) {
  const [t, k, d] = c.split(':'); if (!/^[lts]$/.test(t)) return c;
  const a = E().assuntos[k], g = d || a.d; let n, marca, i = 0; // evita os últimos problemas que ela viu
  do { n = sorteio(); const p = problema(k, +g, E().ritmo.nivel, n); marca = g + '|' + [p.fala, p.enunciado, p.codigo, p.itens, p.linhas, p.ini, p.fim, p.tab?.ini, p.tab?.fim].join('|').split('').reduce((h, x) => (h * 31 + x.charCodeAt(0)) | 0, 7).toString(36); } while ((a.vistos || []).includes(marca) && ++i < 40);
  a.vistos = [...(a.vistos || []), marca].slice(-14);
  return `q:${k}:${g}:${E().ritmo.nivel}:${n}:${t}`;
}
const palpite = k => `p:${k}:${Math.max(1, E().ritmo.nivel)}:${sorteio()}`;
function abrirPartida(x) { S = { fase: 0, pos: 0, erros: {}, desceu: {}, so: 0, ...x }; aquecer(); etapa(); }
function iniciar(k) {
  const p = E().passo;
  if (p && p.fase === k && p.fila.every(existe)) return abrirPartida({ ...p, erros: { ...p.erros }, desceu: { ...p.desceu } });
  const f = FASES[k], as = DA_FASE[k], fila = f.etapas.map(q => q.chave);
  if (f.revisao) fila.unshift(...met.ordenar(met.abertos()).slice(0, 5).map(q => 'l:' + q));
  else { let i = f.etapas.findIndex(q => q.t !== 'conversa' && q.id !== '4a'); fila.splice(i, 0, `n:${as}:${k}`); fila.unshift(...met.lembrar(as).map(q => 'l:' + q), palpite(as)); fila.push(`x:${as}:${k}`); }
  abrirPartida({ fase: k, fila, denovo: !!E().feitas[k] });
}
// Treino: lembrar, palpitar, entender, fazer (até 3 degraus) e fechar. Um assunto só por sessão.
function treinar() {
  const k = met.foco(); if (!k) return; const a = E().assuntos[k];
  abrirPartida({ treino: k, fila: [...met.lembrar(k).map(q => 'l:' + q), palpite(k), ...(a.d <= 3 || a.frio ? ['n:' + k] : []), 't:' + k, 't:' + k, 't:' + k, 'x:' + k] });
}
function revisar() { const l = met.devidos(); if (l.length) abrirPartida({ fila: l.map(k => 'l:' + k) }); }
function desafiar() { abrirPartida({ semana: true, fila: met.filaDesafio().map(([k, d]) => `s:${k}:${d}`) }); }
function fazerPrograminha(p) { const g = E().prontos[p.id]; abrirPartida({ prog: p.id, fila: [...p.chaves], pos: g?.passo || 0, codigo: g?.cod || '' }); }
function guardarPasso() { if (!S?.fase) return; E().passo = { fase: S.fase, fila: S.fila, pos: S.pos, erros: S.erros, desceu: S.desceu, denovo: S.denovo }; E().tsPasso = Date.now(); salvar(); }
function sairPartida() { guardarPasso(); ir(aba === 'trilha' ? 'trilha' : 'hoje'); }

const mistura = n => { const a = [...Array(n).keys()]; do { for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } } while (n > 1 && a.every((v, i) => v === i)); return a; };
let e, T; // etapa atual e a tentativa
function etapa() {
  if (S.pos >= S.fila.length) return terminar();
  S.fila[S.pos] = sortear(S.fila[S.pos]); e = achar(S.fila[S.pos]); guardarPasso();
  T = { fala: e.fala || '', pose: e.t === 'conversa' || e.palpite || e.t === 'explicar' ? 'oi' : 'pensa', falhas: 0, pistas: 0, ajuda: 0, ok: false, selo: e.modo === 'l' ? 'Vamos lembrar' : e.modo === 's' ? 'Sem pista e sem IA' : e.degrau && !e.palpite ? DEGRAUS[e.degrau] : '', semPista: e.modo === 'l' || e.modo === 's' || !!e.prova };
  if (e.t === 'escolha') T.ordem = mistura(e.opcoes.length);
  if (e.t === 'ordem') T.ordem = mistura(e.itens.length);
  if (e.t === 'caminho') T.cmds = [...(e.cmds || [])];
  if (e.t === 'completar') { T.vagas = e.certo.map(() => null); T.banco = mistura(e.pecas.length); }
  if (e.t === 'acompanhar') { T.k = 0; T.vals = []; }
  if (e.t === 'explicar') { T.txt = ''; T.pts = new Set(); }
  if (e.t === 'codigo') { T.cod = T.antes = e.continua ? S.codigo || '' : e.inicio; if (e.continua && T.cod && !T.cod.endsWith('\n')) T.cod += '\n'; T.pose = 'oi'; T.plano = ''; T.planejando = !!e.plano; T.fala = e.plano ? 'Antes do código: que passos você vai seguir? Escreva em português, um por linha.' : 'Escreva e toque em Rodar para eu falar!'; }
  desenhar(true);
}
const semResposta = () => T.ok ? 'disabled' : '';
const CORPO = {
  conversa: () => (e.comentado ? `<div class="lista">${e.comentado.map(([c, x]) => `<div class="card coment"><pre class="cod">${esc(c)}</pre><p>${rico(x)}</p></div>`).join('')}</div>` : '') + (e.codigo ? `<pre class="cod">${esc(e.codigo)}</pre><div class="card saiu"><span class="mut">Aparece na tela</span><b>${esc(e.saida)}</b></div>` : '') + (e.cartoes ? `<div class="lista">${e.cartoes.map(([a, b]) => `<div class="card par"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>` : ''),
  escolha: () => (e.tab ? tabuleiro(e.tab) + fitaFixa(e.cmds) : '') + (e.codigo ? `<pre class="cod">${esc(e.codigo)}</pre>` : '') + `<div class="lista">${T.ordem.map(i => `<button class="op ${T.ok && i === e.certo ? 'certa' : T.errou === i ? 'errada' : ''}" data-a="marcar:${i}" aria-pressed="${T.sel === i}" ${semResposta()}><span>${esc(e.opcoes[i])}</span></button>`).join('')}</div>`,
  casa: () => tabuleiro(e.tab, true) + fitaFixa(e.cmds, e.ate),
  acompanhar: () => { const f = T.vals.length, at = T.ok ? -1 : e.passos[T.k].linha;
    return `<div class="${e.cod ? 'cod' : 'card'} segue">${e.linhas.map((l, i) => `<div class="${i === at ? 'aqui' : ''}">${esc(l)}</div>`).join('')}</div><div class="card"><table class="valores"><tbody>${e.passos.slice(0, T.ok ? undefined : T.k + 1).map((p, i) => `<tr><td>Linha ${p.linha + 1}</td><td>${esc(p.pergunta)}</td><td><b>${i < f ? esc(T.vals[i]) : '?'}</b></td></tr>`).join('')}</tbody></table></div>${T.ok ? '' : `<div class="pecas">${e.passos[T.k].ops.map((o, i) => `<button data-a="marcar:${i}" aria-pressed="${T.sel === i}">${esc(o)}</button>`).join('')}</div>`}`; },
  explicar: () => (e.codigo ? `<pre class="cod">${esc(e.codigo)}</pre>` : '') + (T.ok ? `<div class="card"><span class="mut s">Você disse</span><p style="white-space:pre-wrap">${esc(T.txt)}</p></div><div class="card"><span class="mut s">Um jeito de dizer</span><p>${rico(e.modelo)}</p></div><h2 class="sec">O que você contou?</h2><div class="lista">${e.pontos.map((p, i) => `<button class="op" data-a="ponto:${i}" aria-pressed="${T.pts.has(i)}"><em>${T.pts.has(i) ? svg('<path d="M4 12.5L9.500 18L20 6.500"/>', 'stroke-width="3"') : ''}</em><span>${rico(p)}</span></button>`).join('')}</div>${prof.temChave() ? '<div id="ia"></div><button class="btn claro" data-a="confere">Perguntar à professora</button>' : ''}`
    : `<label class="campo card">Sua explicação<textarea id="txt" class="livre" rows="4" maxlength="600" autocomplete="off">${esc(T.txt)}</textarea></label>`),
  erro: () => (e.tab ? tabuleiro(e.tab) : '') + `<div class="lista">${e.itens.map((t, i) => `<button class="op ${T.ok && i === e.certo ? 'certa' : T.errou === i ? 'errada' : ''}" data-a="marcar:${i}" aria-pressed="${T.sel === i}" ${semResposta()}><em>${i + 1}</em><span>${esc(t)}</span></button>`).join('')}</div>`,
  ordem: () => (e.tab ? tabuleiro(e.tab) : '') + `<div class="lista">${T.ordem.map((v, i) => `<button class="op ${e.mono ? 'mono' : ''} ${T.ok ? 'certa' : ''}" data-a="trocar:${i}" aria-pressed="${T.sel === i}" ${semResposta()}><em>${i + 1}</em><span>${esc(e.itens[v])}</span></button>`).join('')}</div>${T.ok ? '' : '<p class="dica">Toque em dois para trocar de lugar</p>'}`,
  caminho: () => {
    const [px, py_] = T.pos || e.ini, cel = [];
    for (let y = 0; y < e.h; y++) for (let x = 0; x < e.w; x++) { const eu = x === px && y === py_, m = x === e.fim[0] && y === e.fim[1], p = e.pedras.some(q => q[0] === x && q[1] === y), s = (e.estrelas || []).findIndex(q => q[0] === x && q[1] === y); cel.push(`<div class="cel">${eu ? mascote(T.ok ? 'cabecaFeliz' : 'cabeca') : m ? I.maca : p ? I.pedra : s >= 0 && !T.pegas?.has(s) ? I.astro : ''}</div>`); }
    const cur = T.cur < T.cmds.length && !T.anda && !T.ok ? T.cur : -1;
    const grade = `<div class="grade" style="--w:${e.w};--h:${e.h}">${cel.join('')}</div>`;
    if (e.cod) return grade + editor(T.cod, Math.min(6, Math.max(4, e.solucao.split('\n').length)), true);
    return `${grade}<div class="fita" aria-label="Suas ordens">${T.cmds.map((c, i) => `${i === cur ? '<i class="cur"></i>' : ''}<button class="${T.agora === i ? 'agora' : T.bug === i ? 'bug' : ''}" data-a="tirar:${i}" aria-label="Tirar ${SETA[c][0]}" ${T.anda || T.ok ? 'disabled' : ''}>${seta(c)}</button>`).join('') || '<span class="dica">Suas ordens aparecem aqui</span>'}</div>${e.exato && !T.ok ? `<p class="dica">${T.cmds.length} de ${e.max} ordens</p>` : ''}${T.ok ? '' : `<div class="setas">${['E', 'C', 'B', 'D'].map(c => `<button data-a="por:${c}" aria-label="${SETA[c][0]}" ${T.anda ? 'disabled' : ''}>${seta(c)}</button>`).join('')}</div>`}`;
  },
  completar: () => { let v = -1; return `<div class="cod">${e.partes.map(p => p === null ? (v++, `<button class="vaga ${T.vagas[v] === null ? '' : 'cheia'}" data-a="vaga:${v}" aria-label="${T.vagas[v] === null ? 'Espaço vazio' : 'Tirar ' + esc(e.pecas[T.vagas[v]])}" ${semResposta()}>${T.vagas[v] === null ? '' : esc(e.pecas[T.vagas[v]])}</button>`) : esc(p)).join('')}</div>${T.ok ? '' : `<div class="pecas">${T.banco.map(i => `<button data-a="peca:${i}" ${T.vagas.includes(i) ? 'disabled' : ''}>${esc(e.pecas[i])}</button>`).join('')}</div>`}`; },
  codigo: () => `<div class="card enun">${rico(e.enunciado)}</div>` + (T.planejando ? `<label class="campo card">Meu plano<textarea id="txt" class="livre" rows="4" maxlength="400" autocomplete="off" placeholder="Primeiro eu...">${esc(T.plano)}</textarea></label>` : (T.plano ? `<div class="card some"><span class="mut s">Seu plano</span><p style="white-space:pre-wrap">${esc(T.plano)}</p></div>` : '') + editor(T.cod, e.linhas || 3)),
};
// Tabuleiro parado, para pensar sem mexer. Com toque, serve para apontar uma casa.
function tabuleiro(m, toca) {
  const c = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const id = x + ',' + y, aqui = q => q[0] === x && q[1] === y, eu = aqui(T.ok && toca ? e.certo : m.ini), d = eu ? mascote('cabeca') : aqui(m.fim) ? I.maca : m.pedras.some(aqui) ? I.pedra : (m.estrelas || []).some(aqui) ? I.astro : '', nome = `Coluna ${x + 1}, linha ${y + 1}`;
    c.push(toca ? `<button class="cel ${T.sel === id ? 'sel1' : ''} ${T.ok && eu ? 'boa' : ''}" data-a="casa:${id}" aria-label="${nome}" aria-pressed="${T.sel === id}" ${T.ok ? 'disabled' : ''}>${d}</button>` : `<div class="cel">${d}</div>`); }
  return `<div class="grade menor" style="--w:${m.w};--h:${m.h}">${c.join('')}</div>`;
}
const fitaFixa = (c, ate) => `<div class="fita fixa" role="img" aria-label="Ordens: ${c.map(q => SETA[q][0]).join(', ')}">${c.map((q, i) => `<i class="${ate && i < ate ? 'vale' : ''}">${seta(q)}</i>`).join('')}</div>`;
const TECLAS = [['"', 'Aspas'], ['(', 'Abre parêntese'], [')', 'Fecha parêntese'], ['=', 'Igual'], [',', 'Vírgula'], [':', 'Dois pontos']];
// A partir da semana das contas, aparecem também os sinais e as chaves.
const SINAIS = [['+', 'Mais'], ['-', 'Menos'], ['*', 'Vezes'], ['/', 'Dividir'], ['{', 'Abre chave'], ['}', 'Fecha chave']];
const fileira = l => `<div class="teclas">${l.map(([s, n]) => `<button data-a="tecla:${n}" aria-label="${n}" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
const editor = (c, min, jogo) => `<div class="edit"><label for="cod">Seu código</label><div class="area"><div class="nums" aria-hidden="true"></div><textarea id="cod" data-min="${min}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Seu código em Python">${esc(c)}</textarea></div>${jogo ? `<div class="teclas coms">${['esquerda', 'cima', 'baixo', 'direita'].map(k => `<button data-a="comando:${k}">${k}</button>`).join('')}</div>` : ''}<div class="filas">${jogo ? fileira(e.mundo >= 8 ? [...SINAIS.slice(0, 2), ...TECLAS.slice(1, 4), TECLAS[0]] : TECLAS) : (E().feitas[7] ? fileira(SINAIS) : '') + fileira(TECLAS)}</div></div>`;
// Enquanto ela digita, a tela fica só com o enunciado, o campo, as teclas e os botões, tudo acima do teclado.
function digitar(t) {
  const tela = t.closest('.tela'), ver = () => { const a = t.closest('.area'); if (!a) return; const h = parseFloat(getComputedStyle(t).lineHeight), y = 4 + h * (t.value.slice(0, t.selectionEnd).split('\n').length - 1); if (y + h > a.scrollTop + a.clientHeight) a.scrollTop = y + h + 4 - a.clientHeight; else if (y < a.scrollTop) a.scrollTop = y - 4; };
  t.onfocus = () => { tela.classList.add('digitando'); app.querySelector('.rola').scrollTop = 0; ver(); };
  t.onblur = () => setTimeout(() => { if (document.activeElement !== t) { tela.classList.remove('digitando'); const a = t.closest('.area'); if (a) a.scrollTop = 0; } }, 120);
  t.onkeyup = t.onclick = t.mostrar = ver;
}
function ligarEditor(mudou) {
  const t = $('#cod'); if (!t) return;
  const ajusta = () => { const n = Math.max(+t.dataset.min, t.value.split('\n').length); t.rows = n; t.previousElementSibling.textContent = [...Array(n).keys()].map(i => i + 1).join('\n'); };
  t.oninput = () => { const v = py.arrumar(t.value); if (v !== t.value) { const p = t.selectionStart; t.value = v; t.setSelectionRange(p, p); } ajusta(); t.mostrar(); mudou(t.value); };
  digitar(t);
  app.querySelectorAll('.teclas button').forEach(b => { b.onpointerdown = ev => ev.preventDefault(); });
  ajusta();
}
const tecla = (_, b) => { const t = $('#cod'); t.focus({ preventScroll: true }); t.setRangeText(b.dataset.s, t.selectionStart, t.selectionEnd, 'end'); t.oninput(); };

// Escreve o comando em uma linha nova e deixa o cursor dentro dos parênteses.
const comando = k => { const t = $('#cod'); t.focus({ preventScroll: true }); const v = t.value, p = t.selectionStart, ini = v.lastIndexOf('\n', p - 1) + 1, f = v.indexOf('\n', p), fim = f < 0 ? v.length : f, cheia = v.slice(ini, fim).trim(), txt = (cheia ? '\n' : '') + k + '()'; t.setSelectionRange(fim, fim); t.setRangeText(txt, fim, fim, 'end'); t.setSelectionRange(fim + txt.length - 1, fim + txt.length - 1); t.oninput(); };
function desenhar(novo) {
  const y = novo ? 0 : app.querySelector('.rola')?.scrollTop || 0, conv = e.t === 'conversa', rodar = (e.t === 'codigo' && !T.planejando) || (e.t === 'caminho' && !!e.cod), foco = novo ? null : document.activeElement?.dataset?.a;
  const pct = S.jogo ? Math.min(100, 100 * jogadasHoje() / POR_DIA) : Math.round(100 * (S.pos + (T.ok ? 1 : 0)) / S.fila.length);
  const fala = `<div class="fala ${rodar ? 'some' : ''}">${mascote(T.pose)}<div class="bolha" role="status">${T.selo && e.t !== 'caminho' && !T.ok && !T.falhas ? `<span class="s mut">${T.selo}</span><br>` : ''}${T.bruto ? `<b style="font:700 var(--t2)/24px var(--fd);white-space:pre-wrap">${esc(T.bruto)}</b><br>` : ''}${T.ganhou ? `<span class="tresest" role="img" aria-label="${T.ganhou} de 3 estrelas">${[1, 2, 3].map(k => `<i class="${k <= T.ganhou ? 'ok' : ''}">${I.estrela}</i>`).join('')}</span>` : ''}${rico(T.fala)}</div></div>`;
  pintar(`<div class="tela f2 ${e.t === "caminho" ? "tab" : ""} ${e.t === "caminho" && e.cod ? "tabcod" : ""}"><main class="rola"><div class="barra"><button class="fecha" data-a="sair" aria-label="${S.jogo ? 'Sair do jogo' : 'Sair da fase'}">${I.x}</button><div class="prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso da fase"><i style="width:${pct}%"></i></div><b>${S.jogo ? 'Nível ' + S.jogo : `${S.pos + 1} de ${S.fila.length}`}</b></div>
  <h1 class="tit ${e.t === 'caminho' && e.cod ? 'some' : ''}" tabindex="-1">${esc(e.titulo)}</h1>${e.t === 'codigo' ? CORPO.codigo() + fala : fala + CORPO[e.t]()}</main>
  <div class="pe ${botoes()[1]}">${botoes()[0]}</div></div>`, ACOES, novo);
  app.dataset.etapa = S.fila[S.pos];
  const r = app.querySelector('.rola'); r.scrollTop = y;
  if (rodar) ligarEditor(v => { T.cod = v; });
  const tx = $('#txt'); if (tx) { digitar(tx); tx.oninput = () => { T[e.t === 'explicar' ? 'txt' : 'plano'] = tx.value; }; }
  if (foco) app.querySelector(`[data-a="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}
// Botões de baixo: mudam com o momento da etapa.
function botoes() {
  const segue = '<button class="btn" data-a="segue">' + (S.jogo ? 'Próximo nível' : 'Continuar') + '</button>', rosa = (x, t, p) => `<button class="btn rosa" data-a="${x}" ${p === undefined ? '' : `aria-pressed="${p}"`}>${t}</button>`;
  if (T.ok) {
    if (S.jogo || e.palpite || e.t === 'explicar' || e.modo === 's') return [segue, ''];
    if (T.mostrou) return prof.temChave() ? [rosa('porque', 'Por quê?') + segue, 'dois'] : [segue, ''];
    return [rosa('frio', T.frio ? 'Vai voltar!' : 'Deu friozinho', !!T.frio) + segue, 'dois meio'];
  }
  if (e.t === 'conversa') return [rosa('outro', 'Como?') + '<button class="btn" data-a="segue">Entendi</button>', 'dois'];
  const vai = T.planejando ? 'Fazer o código' : e.t === 'explicar' ? 'Conferir' : T.roda ? 'Rodando...' : e.t === 'codigo' || (e.t === 'caminho' && e.cod) ? 'Rodar' : e.palpite ? 'É este!' : 'Testar', teste = `<button class="btn" data-a="testar" ${pronto() ? '' : 'disabled'}>${vai}</button>`;
  if (e.palpite || e.t === 'explicar' || T.planejando) return [teste, ''];
  return [(T.semPista ? rosa('naosei', e.modo === 'l' ? 'Não lembro' : 'Não sei') : rosa('pista', 'Pista')) + teste, T.semPista ? 'dois meio' : 'dois'];
}
function pronto() { if (T.roda || T.anda) return false; return ['escolha', 'erro', 'casa', 'acompanhar'].includes(e.t) ? T.sel !== undefined : e.t === 'completar' ? !T.vagas.includes(null) : e.t === 'caminho' && !e.cod ? T.cmds.length > 0 : true; }
const doAssunto = () => e.assunto || DA_FASE[e.fase] || DA_FASE[S.fase];
// Anota o resultado uma vez só por problema: 'so' (sozinha), 'pista' ou 'erro'. Palpite nunca conta.
function anotar(como) {
  if (T.anotado || S.jogo || e.palpite) return; T.anotado = true;
  const k = e.degrau ? e.assunto : null; met.registrar(k, como, k && S.desceu[k], e.degrau);
  if (como === 'erro') { S.erros[e.id || e.chave] = 1; if (k) S.desceu[k] = 1; } if (como === 'so') S.so++;
  guardarPasso(); salvar();
}
// Código e setas: não funcionou ainda. Ela tenta de novo.
function falha(msg) { T.falhas++; T.pose = 'pensa'; T.fala = msg; T.bruto = ''; desenhar(); }
// Perguntas de resposta única: mostra a certa na hora e explica o porquê em uma frase. O assunto volta amanhã, com outro problema.
function revelar(antes) {
  T.ok = T.mostrou = true; T.pose = 'oi'; T.bruto = '';
  if (e.t === 'escolha' || e.t === 'erro') T.errou = T.sel;
  if (e.t === 'ordem') T.ordem = e.itens.map((_, i) => i);
  if (e.t === 'completar') { const livres = e.pecas.map((_, i) => i); T.vagas = e.certo.map(c => livres.splice(livres.findIndex(i => e.pecas[i] === c), 1)[0]); }
  if (e.t === 'acompanhar') T.vals = e.passos.map(p => p.certo);
  if (e.t === 'caminho') { T.cmds = e.sol || menor(e); T.pos = e.fim; }
  if (e.t === 'codigo') { T.cod = e.solucao; T.planejando = false; }
  T.fala = `${antes || 'A certa é esta.'} ${e.porque || ''}${S.semana ? '' : ' Amanhã volta outro' + (e.degrau > 1 ? ', mais fácil.' : '.')}`; anotar('erro');
  desenhar(); app.querySelector('.rola').scrollTop = 0; app.querySelector('[data-a=segue]')?.focus({ preventScroll: true });
}
function acerto(bruto) {
  T.ok = true; T.pose = 'festa'; T.fala = e.acerto; T.bruto = bruto || '';
  anotar(T.ajuda >= 3 ? 'erro' : T.ajuda || T.pistas ? 'pista' : 'so');
  desenhar(); app.querySelector('.fala')?.scrollIntoView({ block: 'nearest' }); app.querySelector('[data-a=segue]')?.focus({ preventScroll: true });
}
function verPalpite() {
  const bom = T.sel === e.certo; T.ok = true; T.pose = bom ? 'festa' : 'oi'; T.fala = `${bom ? 'Bom palpite!' : 'Foi diferente, e tudo bem: palpite não vale ponto.'} ${e.porque}`; if (!bom) T.errou = T.sel; desenhar();
}
const ACOES = {
  sair: () => S.jogo ? ir('jogo') : sairPartida(), tecla, comando,
  segue: () => { if (S.jogo) return seguirJogo(); if (e.t === 'explicar' && T.pts.size < e.pontos.length) { met.esfriar(e.assunto, true); salvar(); } S.pos++; if (S.prog) guardarParte(); guardarPasso(); etapa(); },
  outro: () => ajuda(true), pista: () => (e.t === 'codigo' || e.t === 'caminho') && !S.jogo ? socorro() : ajuda(false),
  naosei: () => revelar(e.t === 'codigo' ? 'Tudo bem! Um jeito é este.' : e.t === 'caminho' ? 'Tudo bem! Um caminho é este.' : 'Tudo bem! A certa é esta.'),
  porque: () => ajuda(false, 'explica'), confere: (_, b) => pedirIA(b, 'confere'),
  frio: () => { T.frio = !T.frio; met.esfriar(doAssunto(), T.frio); salvar(); if (T.frio) T.fala = 'Anotado! Isso volta primeiro amanhã.'; desenhar(); },
  casa: c => { T.sel = c; desenhar(); }, ponto: i => { i = +i; T.pts.has(i) ? T.pts.delete(i) : T.pts.add(i); desenhar(); },
  marcar: i => { T.sel = +i; T.errou = undefined; desenhar(); },
  trocar: i => { i = +i; if (T.sel === undefined) T.sel = i; else { [T.ordem[i], T.ordem[T.sel]] = [T.ordem[T.sel], T.ordem[i]]; T.sel = undefined; } desenhar(); },
  por: c => { if (T.cmds.length >= e.max) { T.fala = `Cabem só ${e.max} ordens. Toque em uma para tirar.`; } else { const q = T.cur ?? T.cmds.length; T.cmds.splice(q, 0, c); T.cur = q + 1 < T.cmds.length ? q + 1 : undefined; } T.pos = null; T.pegas = null; T.bug = undefined; desenhar(); },
  tirar: i => { T.cmds.splice(+i, 1); T.cur = +i < T.cmds.length ? +i : undefined; T.pos = null; T.pegas = null; T.bug = undefined; desenhar(); },
  peca: i => { T.vagas[T.vagas.indexOf(null)] = +i; desenhar(); }, vaga: i => { T.vagas[+i] = null; desenhar(); },
  testar: () => TESTE[e.t](),
};
const TESTE = {
  escolha: () => e.palpite ? verPalpite() : T.sel === e.certo ? acerto() : revelar(),
  erro: () => T.sel === e.certo ? acerto() : revelar(),
  casa: () => T.sel === e.certo.join(',') ? acerto() : revelar('Eu estou aqui.'),
  acompanhar: () => { const p = e.passos[T.k]; if (p.ops[T.sel] !== p.certo) return revelar(`Na linha ${p.linha + 1}, o certo é ${p.certo}.`); T.vals.push(p.certo); T.sel = undefined; T.k++; if (T.k >= e.passos.length) return acerto(); T.selo = ''; T.fala = 'Isso! E na próxima linha?'; desenhar(); },
  explicar: () => { if (T.txt.trim().length < 12) { T.fala = 'Conte um pouquinho mais. Pode ser do seu jeito, sem palavra difícil.'; return desenhar(); } T.ok = true; T.pose = 'festa'; T.fala = 'Explicar é o que mais ensina! Agora confira: toque no que você contou.'; desenhar(true); },
  ordem: () => { T.sel = undefined; const s = T.ordem.map(v => e.itens[v]); (e.valido ? e.valido(s) : s.every((v, k) => v === e.itens[k])) ? acerto() : revelar('A ordem certa é esta.'); },
  completar: () => T.vagas.every((v, i) => e.pecas[v] === e.certo[i]) ? acerto() : revelar('As peças certas são estas.'),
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
    if (T.planejando) { if (T.plano.trim().length < 8) { T.fala = 'Escreva pelo menos um passo, em português mesmo. Exemplo: “Mostrar a frase”.'; return desenhar(); } T.planejando = false; T.selo = ''; T.fala = 'Bom plano! Agora transforme cada passo em uma linha.'; return desenhar(true); }
    const t = T; $('#cod')?.blur(); if (!t.cod.trim()) { t.fala = 'Ainda não há código. Escreva algo primeiro!'; return desenhar(); }
    t.roda = true; t.fala = 'Lendo o seu código...'; t.bruto = ''; desenhar();
    const r = await py.rodar(t.cod); if (T !== t || !S) return; t.roda = false; t.r = r;
    if (r.tipo === 'falha') { t.fala = py.traduzir(r); return desenhar(); }
    if (r.tipo === 'pergunta') return falha('Por enquanto, vamos sem `input`. Ele chega na semana 3!');
    if (r.tipo !== 'ok') return falha(py.traduzir(r));
    const c = e.confere(r, t.cod, t.antes);
    if (c !== true) { falha(c); if (r.saida.trim()) { T.bruto = r.saida.trim().slice(0, 200); desenhar(); } return; }
    if (e.batiza) { const m = t.cod.match(/^\s*mascote\s*=\s*(["'])(.+?)\1/m); if (m) { E().mascote = m[2].trim().slice(0, 24); E().tsMasc = Date.now(); salvar(); } }
    if (S.prog) S.codigo = t.cod;
    if (e.programa) guardarPrograma(e.id ? 'fase-' + e.id : S.prog ? 'prog-' + S.prog : 'refeito-' + S.refaz, e.programa, t.cod);
    acerto(r.saida.trim().slice(0, 400));
  },
};

// ---------- joguinho da maçã ----------
const feito = n => !!E().jogo.est[n];
// Um mundo só abre quando a trilha já ensinou o assunto e o mundo anterior terminou.
const livre = m => !!E().feitas[MUNDOS[m].fase] && (!m || !vezDe(m - 1));
const vezDe = m => { for (let q = 1; q <= 10; q++) if (!feito(m * 10 + q)) return m * 10 + q; return 0; }; // próximo nível do mundo
function surpresa() { if (MUNDOS.some((_, m) => vezDe(m))) return 0; let n = TOTAL + 1; while (feito(n)) n++; return n; }
const podeJogar = n => feito(n) || (jogadasHoje() < POR_DIA && (n > TOTAL ? n === surpresa() : livre(mundoDe(n)) && vezDe(mundoDe(n)) === n));
const TRINCO = '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="6" width="9" height="6.5" rx="1.8" fill="currentColor" stroke="none"/><path d="M4.500 6V4.500A2.500 2.500 0 0 1 9.500 4.500V6"/></svg>';
function menuJogo() {
  const j = E().jogo, hj = jogadasHoje(), cheio = hj >= POR_DIA;
  const abertos = MUNDOS.map((_, m) => m).filter(livre), falta = abertos.filter(vezDe), n = falta.length ? vezDe(falta[0]) : surpresa();
  const fala = !abertos.length ? 'Termine a fase 1 da trilha e venha brincar comigo!' : cheio ? 'Dez níveis hoje! Amanhã tem mais dez.' : !n ? 'Você fez todos os níveis abertos! Avance na trilha para abrir mais.' : hj ? 'Mais uma maçã?' : 'Estou com fome! Vamos?';
  const mundo = m => { const w = MUNDOS[m], ok = livre(m), vez = vezDe(m), ve = ok || [...Array(10)].some((_, q) => j.est[m * 10 + q + 1]);
    return `<section class="card pilha"><div class="lin"><div style="min-width:0"><h2 class="sec">${w.nome}</h2><p class="mut s">${ok ? w.diz : E().feitas[w.fase] ? 'Abre quando você terminar ' + MUNDOS[m - 1].nome : 'Abre com a fase ' + w.fase + ' da trilha'}</p></div>${ok ? (vez ? '' : I.ok) : I.cadeado}</div>${ve ? `<div class="niveis">${[...Array(10)].map((_, q) => { const k = m * 10 + q + 1, est = j.est[k] || 0; return `<button data-a="nivel:${k}" class="${est ? 'feito' : ok && k === vez ? 'vez' : 'preso'}" ${podeJogar(k) ? '' : 'disabled'} aria-label="Nível ${k}${est ? ', ' + est + ' de 3 estrelas' : ''}">${k}<span aria-hidden="true">${est ? `<span class="estrelas">${[1, 2, 3].map(q => `<svg viewBox="0 0 28 28" class="${q <= est ? '' : 'nao'}"><path d="M14 2L17.700 9.800L26 11L20 17L21.400 25.500L14 21.500L6.600 25.500L8 17L2 11L10.300 9.800Z"/></svg>`).join('')}</span>` : ok && k === vez ? '' : TRINCO}</span></button>`; }).join('')}</div>` : ''}</section>`; };
  pintar(`<div class="tela f2"><main class="rola"><div class="lin"><h1 tabindex="-1">Joguinho</h1><div class="fogo" role="img" aria-label="${hj} de ${POR_DIA} níveis novos hoje">${I.maca.replace('class="fr"', 'width="26" height="26"')}${hj} de ${POR_DIA}</div></div>
  <div class="fala">${mascote(cheio ? 'festa' : 'oi', 'vivo')}<div class="bolha">${fala}</div></div>
  ${cheio ? '' : n ? `<button class="btn" data-a="nivel:${n}">Jogar o nível ${n}</button>` : '<button class="btn" data-a="ir:trilha">Ir para a trilha</button>'}
  ${Object.keys(j.est).length ? '<p class="dica s">Os níveis feitos podem ser repetidos à vontade</p>' : ''}${MUNDOS.map((_, m) => mundo(m)).join('')}</main>${nav()}</div>`, { ir, nivel: k => jogarNivel(+k) });
}
function jogarNivel(n) {
  if (!podeJogar(n)) return ir('jogo');
  prog = null; aba = 'jogo'; e = nivel(n); S = { jogo: n, fase: 0, fila: ['jogo'], pos: 0, erros: {}, desceu: {} };
  T = { fala: e.fala, pose: 'pensa', falhas: 0, pistas: 0, ajuda: 0, ok: false, cmds: [...(e.cmds || [])], cod: e.inicio || '' }; if (e.cod) aquecer(); desenhar(true);
}
function seguirJogo() { const n = S.jogo + 1; if ((n % 10 !== 1 || n > TOTAL + 1) && podeJogar(n)) return jogarNivel(n); ir('jogo'); }

// ---------- ajuda ----------
// A IA só recebe a resposta certa depois que a aluna já viu.
function contexto(tudo) {
  const p = [`Etapa: ${e.titulo}. ${e.fala || ''} ${e.enunciado || ''}`];
  if (e.codigo) p.push('Código mostrado:\n' + e.codigo);
  if (e.t === 'escolha') p.push(`Opções: ${e.opcoes.join(' | ')}.` + (tudo ? ` Certa: ${e.opcoes[e.certo]}.` : '') + (T.errou !== undefined ? ` Ela marcou: ${e.opcoes[T.errou]}.` : ''));
  if (e.t === 'erro') p.push(`Passos: ${e.itens.join(' | ')}.` + (tudo ? ` O errado é: ${e.itens[e.certo]}.` : ''));
  if (e.t === 'ordem') p.push(tudo ? `Ordem certa: ${e.itens.join(' > ')}.` : `Ordem dela agora: ${T.ordem.map(i => e.itens[i]).join(' > ')}.`);
  if (e.t === 'completar') p.push(`Linha com espaços: ${e.partes.map(x => x ?? '___').join('')}. Peças: ${e.pecas.join('  ')}.` + (tudo ? ` Certas, na ordem: ${e.certo.join('  ')}.` : ''))
  if (e.t === 'acompanhar') p.push(`Linhas:\n${e.linhas.join('\n')}` + (tudo ? `\nValores certos: ${e.passos.map(q => q.certo).join(', ')}.` : ''));
  if (e.t === 'explicar') p.push(`O que o código faz: ${e.modelo}\nExplicação dela:\n<<<\n${T.txt.slice(0, 600)}\n>>>`);
  if (e.t === 'caminho') p.push(`Tabuleiro ${e.w} por ${e.h}, mascote na coluna ${e.ini[0] + 1} linha ${e.ini[1] + 1}, maçã na coluna ${e.fim[0] + 1} linha ${e.fim[1] + 1}, pedras: ${e.pedras.map(q => `coluna ${q[0] + 1} linha ${q[1] + 1}`).join('; ') || 'nenhuma'}. ${e.cod ? `Ela escreve em Python com os comandos direita(), esquerda(), cima() e baixo(), que aceitam o número de casas. Pedido: ${e.fala}${tudo ? '\nUma solução:\n' + e.solucao : ''}\nCódigo dela:\n<<<\n${T.cod.slice(0, 1500)}\n>>>` : `Ordens dela: ${T.cmds.map(c => SETA[c][0]).join(', ') || 'nenhuma'}.`}` + (e.estrelas?.length ? ` Antes da maçã precisa passar nas estrelas: ${e.estrelas.map(q => `coluna ${q[0] + 1} linha ${q[1] + 1}`).join('; ')}.` : '') + (tudo && e.sol ? ` Um caminho certo: ${e.sol.map(c => SETA[c][0]).join(', ')}. Máximo de ordens: ${e.max}.` : ''));
  if (e.t === 'codigo') p.push(`${tudo ? 'Uma solução possível:\n' + e.solucao + '\n' : ''}Código dela:\n<<<\n${T.cod.slice(0, 1500)}\n>>>\n` + (T.r ? `Resultado: ${T.r.tipo === 'ok' ? 'mostrou ' + JSON.stringify(T.r.saida.slice(0, 300)) : T.r.detalhe}` : 'Ela ainda não rodou.'));
  return p.join('\n');
}
async function pedirIA(b, modo) {
  b.disabled = true; const t0 = b.textContent; b.textContent = 'Pensando...'; const quadro = b.parentElement.querySelector('#ia');
  try { const t = await prof.perguntar(contexto(modo === 'explica' || modo === 'confere'), modo, e.solucao); if (quadro?.isConnected) quadro.innerHTML = `<div class="card" role="status">${rico(t)}</div>`; }
  catch (x) { if (quadro?.isConnected) quadro.innerHTML = `<p class="erro" role="alert">${esc(x.message)}</p>`; }
  if (b.isConnected) { b.disabled = false; b.textContent = t0; }
}
const IA = t => prof.temChave() ? `<div id="ia"></div><button class="btn claro" data-a="ia">${t}</button>` : '';
function ajuda(outro, modo) {
  if (!outro && !modo) T.pistas = Math.max(T.pistas, 1);
  const muito = S.jogo && T.falhas >= 3 && e.solucao;
  const ver = () => {
    const d = modo ? [e.porque || ''] : outro ? [e.outro] : e.dicas.slice(0, T.pistas), ia = modo || (outro ? 'outro' : T.falhas ? 'pergunta' : '');
    abrirFolha(`<h2>${modo ? 'Por quê?' : outro ? 'De outro jeito' : 'Uma pista'}</h2>${d.filter(Boolean).map(x => `<div class="card">${rico(x)}</div>`).join('')}
    ${!outro && !modo && T.pistas < e.dicas.length ? '<button class="btn rosa" data-a="mais">Mais uma pista</button>' : ''}
    ${muito ? '<button class="btn claro" data-a="resp">Ver um jeito de fazer</button>' : ''}
    ${ia ? IA('Perguntar à professora') : ''}<button class="btn" data-a="fechar">Voltar</button>`, { mais: () => { T.pistas++; ver(); }, resp: (_, b) => { b.outerHTML = `<pre class="cod">${esc(e.solucao)}</pre>`; }, ia: (_, b) => pedirIA(b, ia) });
  };
  ver();
}
// Ajuda em degraus: primeiro ela tenta, depois uma pergunta, depois um exemplo parecido, e só então a resposta.
function socorro() {
  const tentou = T.falhas > 0 || (e.t === 'codigo' ? T.cod.trim() !== (T.antes || '').trim() : T.cmds.join('') !== (e.cmds || []).join(''));
  if (!tentou) { T.fala = 'Tente uma vez do seu jeito, mesmo sem certeza. Depois eu te ajudo com uma pista!'; T.pose = 'oi'; T.selo = ''; return desenhar(); }
  const ver = () => {
    T.ajuda = Math.max(1, T.ajuda); const cod = e.t === 'codigo', pode = T.falhas > T.ajuda, ex = cod && T.ajuda >= 2 && (T.ex ||= parecido(doAssunto() && ASSUNTOS[doAssunto()].cod ? doAssunto() : 'juntar', e));
    abrirFolha(`<h2>${['', 'Pense comigo', 'Um exemplo parecido', 'Um jeito de fazer'][T.ajuda]}</h2>${T.ajuda < 3 ? `<div class="card">${rico(e.dicas[0])}</div>` : ''}
    ${T.ajuda === 2 ? (ex ? `<pre class="cod">${esc(ex.solucao)}</pre><p>É outro problema, mas a ideia é a mesma. O que muda no seu?</p>` : `<div class="card">${rico(e.dicas[1] || e.dicas[0])}</div>`) : ''}
    ${T.ajuda === 3 ? (cod ? `<pre class="cod">${esc(e.solucao)}</pre>` : fitaFixa(e.sol || menor(e))) + `<p>${rico(e.porque || 'Compare com o seu, uma parte de cada vez.')} Agora faça você, sem copiar e colar.</p>` : ''}
    ${T.ajuda < 3 ? (pode ? `<button class="btn rosa" data-a="mais">${T.ajuda === 1 ? 'Ver um exemplo parecido' : 'Ver a resposta'}</button>` : `<p class="dica s">${T.ajuda === 1 ? 'O exemplo parecido' : 'A resposta'} abre depois de mais uma tentativa</p>`) : ''}
    ${IA(['', 'A professora pergunta', 'Outro exemplo da professora', 'A professora explica'][T.ajuda])}<button class="btn" data-a="fechar">Voltar ao desafio</button>`, { mais: () => { T.ajuda++; ver(); }, ia: (_, b) => pedirIA(b, ['', 'pergunta', 'exemplo', 'explica'][T.ajuda]) });
  };
  ver();
}

// ---------- fim ----------
// Programinha em partes: guarda até onde ela chegou.
function guardarParte() { E().prontos[S.prog] = { ...E().prontos[S.prog], passo: S.pos, cod: S.codigo, ts: Date.now() }; salvar(); }
function terminar() {
  const k = S.fase, f = FASES[k], g = S, novos = Object.keys(S.erros).length, st = E(), as = g.treino;
  st.dias[dia()] = (st.dias[dia()] || 0) + 1;
  if (k) { const x = st.feitas[k]; st.feitas[k] = { em: x?.em || dia(), vezes: (x?.vezes || 0) + 1 }; st.passo = null; st.tsPasso = Date.now(); if (novos) met.esfriar(DA_FASE[k] || met.foco() || 'print', true); }
  if (g.prog) st.prontos[g.prog] = { em: dia(), ts: Date.now() };
  if (g.refaz && !novos) st.prontos[g.refaz] = { ...st.prontos[g.refaz], refeito: dia(), ts: Date.now() };
  met.preparar(); met.ajustarRitmo(); met.fotografar();
  if (g.semana) Object.assign(st.semanas[met.segunda()], { des: { c: g.so, t: g.fila.length } });
  const titulo = k ? NOMES[k] : as ? ASSUNTOS[as].nome : g.semana ? 'Desafio da semana' : g.prog ? PROGRAMINHAS.find(p => p.id === g.prog).nome : g.refaz ? 'De cabeça!' : 'Revisão do dia';
  const conta = k ? f.aprendeu : as ? (met.aprendido(st.assuntos[as]) ? 'Aprendido: você já faz isso sozinha!' : met.estagio(st.assuntos[as])) : g.semana ? `${g.so} de ${g.fila.length} sem ajuda nenhuma` : g.prog ? 'Um programa seu, que serve de verdade' : 'O que é difícil fica fácil quando volta';
  S = null; salvar(); const seq = sequencia(), prox = proximaFase();
  const cor = ['#FFC24B', '#F0659D', '#FFFFFF', '#9B8AF0', '#35B58A'];
  pintar(`<div class="tela f3">${[...Array(26)].map((_, i) => `<i class="conf" style="left:${(i * 37) % 100}%;background:${cor[i % 5]};animation-delay:${(i % 9) * .13}s"></i>`).join('')}<main class="rola"><div style="text-align:center;color:#fff;padding-top:8px"><h1 tabindex="-1">Você conseguiu!</h1><p>${titulo}</p></div>
  <div class="festeja">${mascote('festa', 'vivo')}</div>
  <div class="card pilha"><div class="brinde">${I.fogo}${seq} ${seq === 1 ? 'dia' : 'dias em seguida'}</div><div class="dias">${semana().map(d => `<div>${d.l}<i class="${d.feito ? 'ok' : ''}">${d.feito ? '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Feito"><path d="M3.500 9.500L7.500 13.500L14.500 5"/></svg>' : ''}</i></div>`).join('')}</div></div>
  <div class="card"><span class="mut s">${k ? 'Hoje você aprendeu' : as ? 'Onde você está' : 'Muito bem'}</span><p style="font-weight:700">${rico(conta)}</p>${novos ? `<p class="mut s" style="margin-top:8px">O que foi difícil volta amanhã, com outro problema.</p>` : ''}</div></main>
  <div class="pe"><button class="btn" data-a="ir:${k ? 'trilha' : 'hoje'}">${k ? 'Ver a trilha' : 'Pronto'}</button>${k && prox === k + 1 && prox <= ULTIMA ? `<button class="btn claro" data-a="jogar:${prox}">Jogar a próxima</button>` : ''}</div></div>`, { ir, jogar: n => iniciar(+n) });
}

// ---------- programas ----------
function guardarPrograma(id, t, c) { E().programas[id] = { t, c, ts: Date.now() }; salvar(); }
function programas() {
  const l = Object.entries(E().programas).filter(([, p]) => !p.fora).sort((a, b) => b[1].ts - a[1].ts), cor = ['#EAE5FF', '#FFE1EC', '#FFF1D2', '#D6F3E6'];
  pintar(`<div class="tela f2"><main class="rola"><h1 tabindex="-1">Meus programas</h1>
  ${l.length ? `<div class="lista">${l.map(([id, p], i) => `<button class="card item" data-a="abrir:${esc(id)}"><div class="sel" style="background:${cor[i % 4]}">${svg('<path d="M8 7L3 12L8 17M16 7L21 12L16 17"/>', 'width="22" height="22"')}</div><div><b>${esc(p.t)}</b><span class="s mut">${p.c.split('\n').length} ${p.c.split('\n').length === 1 ? 'linha' : 'linhas'}, ${new Date(p.ts).toLocaleDateString('pt-BR')}</span></div>${I.seta}</button>`).join('')}</div>` : `<div class="fala">${mascote('oi')}<div class="bolha">Aqui ficam os programas que você criar. O primeiro nasce na fase 4, mas você já pode inventar!</div></div>`}
  <button class="btn" data-a="novo">Inventar um programa</button></main>${nav()}</div>`, { ir, abrir: id => abrirPrograma(id), novo: () => abrirPrograma('p' + Date.now()) });
}
function abrirPrograma(id) {
  const p = E().programas[id] || { t: 'Meu programa', c: '' }; prog = { id, t: p.t, c: p.c, resp: [], fala: 'Escreva e toque em Rodar!', pose: 'oi', bruto: '' }; aquecer(); telaPrograma(true);
}
function telaPrograma(novo) {
  const g = prog;
  pintar(`<div class="tela f2"><main class="rola"><div class="barra"><button class="fecha" data-a="volta" aria-label="Voltar">${svg('<path d="M15 5L8 12L15 19"/>', 'width="22" height="22"')}</button><h1 class="tit" tabindex="-1" style="flex:1;overflow:hidden;text-overflow:ellipsis">${esc(g.t)}</h1><button class="peq" data-a="mais" style="padding:0 16px">Editar</button></div>${editor(g.c, 6)}
  <div class="fala some">${mascote(g.pose)}<div class="bolha" role="status">${g.bruto ? `<b style="white-space:pre-wrap">${esc(g.bruto)}</b>${g.fala ? '<br>' : ''}` : ''}${rico(g.fala)}</div></div>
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
  pintar(`<div class="tela f2"><main class="rola"><h1 tabindex="-1">Ajustes</h1>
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
  if (novo && met.preparar()) salvar();
  const s = $('#sit'); if (s) s.textContent = nuvem.situacao();
  const digitando = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
  if (!E().nome || S || prog || digitando || folha.innerHTML) return;
  if (novo && (aba === 'hoje' || aba === 'trilha' || aba === 'programas') && app.querySelector('.nav')) TELAS[aba](); else if (aba === 'ajustes' && novo) ajustes(false);
});
// Altura da tela. Encolhe junto com o teclado do iPhone. No ícone da tela inicial, o iPhone às vezes informa
// uma altura sem a barra de cima, e sobrava um vazio embaixo: nesse caso vale a altura real do aparelho.
const vv = window.visualViewport;
function medir() {
  const k = vv && innerHeight - vv.height > 120, falta = screen.height - innerHeight, curto = navigator.standalone && innerHeight > innerWidth && falta > 20 && falta < 100;
  document.documentElement.classList.toggle('baixa', !!k && vv.height < 420);
  document.documentElement.style.setProperty('--alt', k ? vv.height + 'px' : curto ? screen.height + 'px' : '100dvh'); if (k || curto) scrollTo(0, 0);
  document.activeElement?.mostrar?.();
}
// Aplicativo não dá zoom, nem com dois dedos nem com toques seguidos.
for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, ev => ev.preventDefault(), { passive: false });
document.addEventListener('touchmove', ev => { if (ev.touches.length > 1 && ev.cancelable) ev.preventDefault(); }, { passive: false });
medir(); addEventListener('resize', medir); vv?.addEventListener('resize', medir);
addEventListener('pagehide', () => nuvem.conta() && guardarPasso());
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
