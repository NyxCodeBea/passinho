// Progresso: guardado na hora no aparelho e, com login, também na nuvem (nuvem.js).
const K = 'passinho.v1';
const vazio = () => ({ v: 1, nome: '', mascote: '', tsNome: 0, tsMasc: 0, feitas: {}, dias: {}, rev: {}, programas: {}, passo: null, tsPasso: 0, jogo: { n: 0, est: {}, dia: '', hoje: 0 } });
let st = vazio();
try { const s = JSON.parse(localStorage.getItem(K)); if (s && s.v === 1) st = { ...vazio(), ...s }; } catch {}
const ouvintes = [];
export const aoSalvar = f => ouvintes.push(f);
export const E = () => st;
export let salvou = true;
function gravar() { try { localStorage.setItem(K, JSON.stringify(st)); salvou = true; } catch { salvou = false; } }
export function salvar() { gravar(); ouvintes.forEach(f => f()); }
export function trocar(novo) { st = { ...vazio(), ...novo }; gravar(); }

// Apaga tudo o que é do Passinho neste aparelho (e só dele: os outros apps ficam no mesmo endereço).
// ficam: nomes que não são apagados (ao sair, a chave do Gemini continua; se outra conta entrar, some tudo)
export function limpar(ficam = []) {
  st = vazio();
  try { Object.keys(localStorage).filter(k => k.startsWith('passinho.') && !ficam.includes(k)).forEach(k => localStorage.removeItem(k)); } catch {}
}
export const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function maisDias(n, base = new Date()) { const d = new Date(base); d.setHours(12); d.setDate(d.getDate() + n); return dia(d); }
export function sequencia() { let n = 0, i = st.dias[dia()] ? 0 : -1; while (st.dias[maisDias(i)]) { n++; i--; } return n; }
export function semana() { const hoje = new Date(), seg = -((hoje.getDay() + 6) % 7); return [...'STQQSSD'].map((l, i) => ({ l, feito: !!st.dias[maisDias(seg + i)], hoje: seg + i === 0 })); }
export const proximaFase = () => { let n = 1; while (st.feitas[n]) n++; return n; };
export const paraRevisar = () => Object.entries(st.rev).filter(([, r]) => r.n < 3 && r.em <= dia()).map(([id]) => id);

export const jogadasHoje = () => st.jogo.dia === dia() ? st.jogo.hoje : 0;
export function venceuNivel(n, estrelas) {
  const j = st.jogo;
  const novo = !j.est[n]; j.est[n] = Math.max(j.est[n] || 0, estrelas); j.n = Math.max(j.n, n);
  if (novo) { j.hoje = jogadasHoje() + 1; j.dia = dia(); }
  salvar();
}

const ESPERA = [1, 3, 7];
export function marcarErro(id) { st.rev[id] = { n: 0, em: maisDias(1), ts: Date.now() }; }
export function marcarAcerto(id) { const r = st.rev[id]; if (!r || r.n >= 3) return; const n = r.n + 1; st.rev[id] = { n, em: maisDias(ESPERA[n] || 0), ts: Date.now() }; }

// Junta o progresso de dois aparelhos sem perder nada: fica sempre o mais avançado ou o mais recente.
export function juntar(a, b) {
  if (!b || b.v !== 1) return a;
  const o = { ...vazio(), ...b, ...a };
  o.feitas = { ...b.feitas };
  for (const k in a.feitas) { const x = a.feitas[k], y = o.feitas[k]; o.feitas[k] = y ? { em: x.em < y.em ? x.em : y.em, vezes: Math.max(x.vezes || 1, y.vezes || 1) } : x; }
  o.dias = { ...b.dias }; for (const k in a.dias) o.dias[k] = Math.max(a.dias[k], o.dias[k] || 0);
  for (const c of ['rev', 'programas']) { o[c] = { ...b[c] }; for (const k in a[c]) { const x = a[c][k], y = o[c][k]; o[c][k] = !y || (x.ts || 0) >= (y.ts || 0) ? x : y; } }
  const ja = a.jogo || vazio().jogo, jb = b.jogo || vazio().jogo, est = { ...jb.est };
  for (const k in ja.est) est[k] = Math.max(ja.est[k], est[k] || 0);
  const jd = ja.dia === jb.dia ? { dia: ja.dia, hoje: Math.max(ja.hoje, jb.hoje) } : ja.dia > jb.dia ? { dia: ja.dia, hoje: ja.hoje } : { dia: jb.dia, hoje: jb.hoje };
  o.jogo = { n: Math.max(ja.n, jb.n), est, ...jd };
  const recente = (campo, ts) => { const s = (b[ts] || 0) > (a[ts] || 0) ? b : a; o[campo] = s[campo]; o[ts] = s[ts]; };
  recente('nome', 'tsNome'); recente('mascote', 'tsMasc'); recente('passo', 'tsPasso');
  if (o.passo && o.passo.fase && o.feitas[o.passo.fase] && !(o.passo.denovo)) o.passo = null;
  return o;
}
