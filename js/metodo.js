// Regras do método: níveis, revisões, friozinho e ritmo. Aqui não há tela, só as contas.
import { E, dia, maisDias } from './estado.js';
import { ASSUNTOS, DA_FASE, ANTIGOS, PROGRAMINHAS } from './assuntos.js';
export const VOLTA = [1, 3, 7, 16, 35], MAX = 8, SUBIDAS = 3;
const novo = () => ({ d: 1, dias: [], i: 0, em: '', frio: 0, dia: '', sub: 0, ts: 1 });
const CODIGO = ['print', 'caixinha', 'juntar'];
export const aprendido = a => !!a && a.d === 7 && a.dias.length >= 3;
export const nivelDe = a => aprendido(a) ? 2 : a && a.d >= 4 ? 1 : 0; // 2 faço sozinha, 1 faço com ajuda, 0 ainda não
export const estagio = a => a.d === 7 ? a.dias.length ? `Fiz sozinha em ${Math.min(3, a.dias.length)} de 3 dias` : 'Pronta para fazer sozinha' : a.d >= 4 ? 'Completo com pista' : 'Reconheço';
export const aberto = k => { const x = ASSUNTOS[k]; return x.misto ? CODIGO.filter(c => aprendido(E().assuntos[c])).length >= 2 : !!E().feitas[x.fase]; };
export const abertos = () => Object.keys(ASSUNTOS).filter(k => aberto(k) && E().assuntos[k]);

// Cria a ficha dos assuntos abertos. O que já estava concluído entra na fila de revisão.
// ts baixo: se outro aparelho já avançou, o avanço dele sempre vence.
export function preparar() {
  let mudou = false; const s = E();
  for (const k in ASSUNTOS) if (aberto(k) && !s.assuntos[k]) {
    const x = ASSUNTOS[k], hoje = !x.misto && s.feitas[x.fase].em === dia(), erros = Object.keys(s.rev).some(id => s.rev[id].n < 3 && DA_FASE[id[0]] === k);
    s.assuntos[k] = { ...novo(), d: x.misto ? 7 : 1, em: hoje ? maisDias(1) : dia(), frio: erros ? 1 : 0 }; mudou = true;
  }
  return mudou;
}
const peso = a => (a.frio ? 0 : 1);
export const ordenar = l => l.sort((x, y) => { const a = E().assuntos[x], b = E().assuntos[y]; return peso(a) - peso(b) || (a.em < b.em ? -1 : a.em > b.em ? 1 : a.d - b.d); });
// Para revisar hoje: primeiro os friozinhos, no máximo 8, sem acumular.
export const devidos = () => ordenar(abertos().filter(k => E().assuntos[k].em <= dia())).slice(0, MAX);
// Um ou dois para lembrar, sempre de dias anteriores.
export function lembrar(fora) {
  const d = devidos().filter(k => k !== fora); if (d.length) return d.slice(0, 2);
  return ordenar(abertos().filter(k => k !== fora && E().assuntos[k].dia !== dia() && (ASSUNTOS[k].misto || E().feitas[ASSUNTOS[k].fase].em < dia()))).slice(0, 1);
}
// O assunto do treino: friozinho, depois o que ainda não foi aprendido, um por sessão.
export function foco() {
  const l = abertos(), f = l.filter(k => !aprendido(E().assuntos[k])); const hoje = k => E().assuntos[k].dia === dia() && E().assuntos[k].sub >= SUBIDAS ? 1 : 0;
  return ordenar(f.length ? f : l).sort((a, b) => hoje(a) - hoje(b))[0];
}

// O que aconteceu em um problema: 'so' (sem pista), 'pista' ou 'erro'.
export function registrar(k, como, desceu, degrau = 0) {
  const s = E(), h = s.hist[dia()] ||= [0, 0]; h[1]++; if (como === 'so') h[0]++;
  const a = k && s.assuntos[k]; if (!a) return;
  const venceu = a.em <= dia(); if (a.dia !== dia()) { a.dia = dia(); a.sub = 0; }
  a.ts = Date.now();
  if (como === 'erro') { // volta amanhã, um degrau abaixo, uma vez por sessão
    if (!desceu) { if (a.dias.length >= 3) a.dias = a.dias.slice(-2); a.d = Math.max(1, a.d - 1); a.i = 0; }
    a.em = maisDias(1); return;
  }
  if (como === 'pista') { if (a.i) a.i = 0; a.em = maisDias(1); return; }
  a.frio = 0;
  if (degrau && degrau < a.d) { if (venceu) a.em = maisDias(1); return; } // um degrau já vencido não conta de novo
  if (a.d < 7) { if (a.sub < SUBIDAS) { a.d++; a.sub++; } a.em = maisDias(1); return; }
  const ja = aprendido(a); if (!a.dias.includes(dia())) a.dias = [...a.dias, dia()].slice(-6);
  if (!ja) { a.i = 0; a.em = maisDias(VOLTA[0]); }
  else if (venceu) { a.i = Math.min(VOLTA.length - 1, a.i + 1); a.em = maisDias(VOLTA[a.i]); }
}
export function esfriar(k, sim) { const a = E().assuntos[k] ||= novo(); a.frio = sim ? 1 : 0; if (sim) a.em = maisDias(1); a.ts = Date.now(); }

// Nível certo: três dias acertando quase tudo sobe um pouco; um dia com muitos erros desce, sem alarde.
export function ajustarRitmo() {
  const s = E(), h = s.hist, dias = Object.keys(h).filter(d => h[d][1] >= 3 && d > (s.ritmo.em || '')).sort(), hj = h[dia()];
  if (hj && hj[1] >= 4 && hj[0] / hj[1] < .5) { if (s.ritmo.nivel) { s.ritmo = { nivel: s.ritmo.nivel - 1, em: dia() }; s.tsRitmo = Date.now(); } }
  else if (dias.length >= 3 && dias.slice(-3).every(d => h[d][0] / h[d][1] >= .85) && s.ritmo.nivel < 2) { s.ritmo = { nivel: s.ritmo.nivel + 1, em: dia() }; s.tsRitmo = Date.now(); }
  for (const d of Object.keys(h).sort().slice(0, -60)) delete h[d];
}

// ---------- semana ----------
export const segunda = () => { const h = new Date(); return maisDias(-((h.getDay() + 6) % 7)); };
export function fotografar() { const s = E(), k = segunda(), f = {}; for (const a of abertos()) f[a] = nivelDe(s.assuntos[a]); s.semanas[k] = { ...s.semanas[k], foto: f, ts: Date.now() }; }
export const semanaPassada = () => { const k = Object.keys(E().semanas).filter(x => x < segunda() && E().semanas[x].foto).sort().pop(); return k && E().semanas[k].foto; };
const deAntes = () => abertos().filter(k => ASSUNTOS[k].misto || E().feitas[ASSUNTOS[k].fase].em < segunda());
export const desafio = () => { const l = deAntes(), f = E().semanas[segunda()]?.des; return { ha: l.length > 0 && !f, feito: f }; };
export function filaDesafio() { const l = ordenar(deAntes()).sort((a, b) => !!ASSUNTOS[b].misto - !!ASSUNTOS[a].misto), r = []; for (let i = 0; i < 4; i++) { const k = l[i % l.length], d = E().assuntos[k].d; r.push([k, d >= 4 ? 7 : d]); } return r; }

// ---------- programinhas ----------
export const programinha = () => PROGRAMINHAS.find(p => E().feitas[p.depois] && !E().prontos[p.id]?.em);
export function refazer() {
  const mes = maisDias(-30);
  return [...ANTIGOS.map(p => [p, E().feitas[p.depois]?.em]), ...PROGRAMINHAS.map(p => [p, E().prontos[p.id]?.em])].filter(([p, em]) => em && em <= mes && !E().prontos[p.id]?.refeito).map(([p]) => p)[0];
}
