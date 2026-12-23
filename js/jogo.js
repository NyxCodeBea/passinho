// Joguinho da maçã: níveis criados por sorteio fixo (o nível 12 é sempre o mesmo) e sempre com solução.
export const POR_DIA = 10;
export const MUNDOS = [
  { nome: 'Primeiros passos', diz: 'Chegue até a maçã' },
  { nome: 'Conta certa', diz: 'Use poucas ordens' },
  { nome: 'Caça ao bug', diz: 'Conserte o caminho' },
  { nome: 'Pegue a estrela', diz: 'Estrela antes da maçã' },
  { nome: 'Duas estrelas', diz: 'Planeje a volta' },
  { nome: 'Bug escondido', diz: 'Conserte com estrela' },
  { nome: 'Labirinto', diz: 'Tabuleiro cheio de pedras' },
];
export const mundoDe = n => Math.min(6, Math.floor((n - 1) / 10));
const D = { E: [-1, 0], C: [0, -1], B: [0, 1], D: [1, 0] };
const DIZ = { E: 'ir para a esquerda', C: 'subir', B: 'descer', D: 'ir para a direita' };
const sorte = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mesmo = (a, x, y) => a[0] === x && a[1] === y;

// Anda pelas ordens e conta o que aconteceu.
export function andar(e, cmds) {
  let [x, y] = e.ini; const pegas = new Set(), passos = [];
  for (let i = 0; i < cmds.length; i++) {
    const [dx, dy] = D[cmds[i]], nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= e.w || ny >= e.h) return { passos, bate: i, por: 'fora', pegas };
    if (e.pedras.some(p => mesmo(p, nx, ny))) return { passos, bate: i, por: 'pedra', pegas };
    x = nx; y = ny; (e.estrelas || []).forEach((s, k) => { if (mesmo(s, x, y)) pegas.add(k); });
    passos.push([x, y]);
  }
  const chegou = mesmo(e.fim, x, y);
  return { passos, pegas, chegou, ok: chegou && pegas.size === (e.estrelas || []).length };
}
// Menor caminho (busca em largura), pegando todas as estrelas.
export function menor(e) {
  const es = e.estrelas || [], cheio = (1 << es.length) - 1, vi = new Set([e.ini + '|0']); let fila = [[e.ini[0], e.ini[1], 0, '']];
  while (fila.length) {
    const prox = [];
    for (const [x, y, m, c] of fila) {
      if (mesmo(e.fim, x, y) && m === cheio) return [...c];
      for (const k of 'DBCE') {
        const nx = x + D[k][0], ny = y + D[k][1]; if (nx < 0 || ny < 0 || nx >= e.w || ny >= e.h || e.pedras.some(p => mesmo(p, nx, ny))) continue;
        let nm = m; es.forEach((s, i) => { if (mesmo(s, nx, ny)) nm |= 1 << i; });
        const id = nx + ',' + ny + '|' + nm; if (!vi.has(id)) { vi.add(id); prox.push([nx, ny, nm, c + k]); }
      }
    }
    fila = prox;
  }
  return null;
}
const curvas = c => c.reduce((n, k, i) => n + (i && k !== c[i - 1] ? 1 : 0), 0);
function retoLivre(e) { // chega fazendo só um "L"? então está fácil demais
  const [dx, dy] = [e.fim[0] - e.ini[0], e.fim[1] - e.ini[1]], h = Array(Math.abs(dx)).fill(dx > 0 ? 'D' : 'E'), v = Array(Math.abs(dy)).fill(dy > 0 ? 'B' : 'C');
  return andar(e, [...h, ...v]).ok || andar(e, [...v, ...h]).ok;
}
//            largura altura pedras  menor caminho  curvas estrelas
const REGRA = [
  i => [i < 8 ? 4 : 5, i < 4 ? 3 : 4, 2 + (i >> 1), 3 + (i >> 1), 5 + (i >> 1), i < 2 ? 1 : 2, 0],
  i => [i < 4 ? 4 : 5, 4, 4 + (i >> 1), 5 + (i >> 2), 7 + (i >> 1), 2 + (i > 3), 0],
  i => [i < 5 ? 4 : 5, 4, 3 + (i >> 1), 5 + (i >> 2), 7 + (i >> 2), 2, 0],
  i => [i < 4 ? 4 : 5, 4, 3 + (i >> 1), 6, 8 + (i >> 2), 2, 1],
  i => [5, i < 5 ? 4 : 5, 4 + (i >> 1), 8, 11, 3, 2],
  i => [5, 5, 5 + (i >> 1), 8, 10, 3, 1],
  i => [5, 5, 8 + (i >> 2), 9 + (i > 5), 13, 4, 1],
];
const guarda = {};
export function nivel(n) {
  if (guarda[n]) return guarda[n];
  const m = n <= 70 ? mundoDe(n) : [6, 4, 5, 6, 3][n % 5], [w, h, np, lo, hi, cv, ne] = REGRA[m](n <= 70 ? (n - 1) % 10 : 9), conserta = m === 2 || m === 5;
  let e, sol;
  for (let s = 0; ; s++) {
    const r = sorte(n * 7919 + s), casas = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) casas.push([x, y]);
    for (let i = casas.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [casas[i], casas[j]] = [casas[j], casas[i]]; }
    e = { w, h, ini: casas[0], fim: casas[1], estrelas: casas.slice(2, 2 + ne), pedras: casas.slice(2 + ne, 2 + ne + np) };
    sol = menor(e); const folga = s > 4000 ? 1 : 0;
    if (!sol || sol.length < lo - folga || sol.length > hi || curvas(sol) < cv - folga) continue;
    if (n > 3 && retoLivre({ ...e, estrelas: [] }) && !ne) continue;
    if (ne && sol.length <= menor({ ...e, estrelas: [] }).length && s < 4000) continue;
    if (conserta) {
      const tipo = ['sobra', 'troca', 'falta'][n % 3], k = 1 + Math.floor(r() * (sol.length - 2)), c = [...sol], outra = [...'EDCB'].filter(q => q !== sol[k]);
      const q = outra[Math.floor(r() * 3)];
      if (tipo === 'sobra') c.splice(k, 0, q); else if (tipo === 'troca') c[k] = q; else c.splice(k, 1);
      if (andar(e, c).ok) continue; // o bug precisa ser bug de verdade
      Object.assign(e, { cmds: c, bugTipo: tipo, bugEm: k });
    }
    break;
  }
  const exato = m === 1 || m === 6, est = ne === 1 ? 'a estrela' : 'as estrelas';
  const fala = conserta ? `Há um bug nestas ordens! Toque em uma seta para tirar e ponha outra no lugar.${ne ? ' Não esqueça a estrela.' : ''}` : exato ? `Desta vez, você só tem ${sol.length} ordens. Pense antes!${ne ? ' E pegue a estrela.' : ''}` : ne ? `Pegue ${est} primeiro. Depois, a maçã!` : ['Me leve até a maçã!', 'Que fome! Qual é o caminho?', 'Desvie das pedras e chegue à maçã.'][n % 3];
  const bug = conserta && { sobra: 'Há uma ordem sobrando. Tire a ordem ', troca: 'Uma seta aponta para o lado errado. É a ordem ', falta: 'Falta uma ordem logo depois da ordem ' }[e.bugTipo] + (e.bugTipo === 'falta' ? e.bugEm : e.bugEm + 1) + '.';
  const dicas = conserta ? ['Siga as setas com o dedo, desde o começo, até algo dar errado.', bug] : [ne ? `Olhe onde está ${ne === 1 ? 'a estrela' : 'cada estrela'} e pense no caminho até lá.` : 'Olhe as pedras primeiro e procure por onde dá para passar.', `Comece por ${DIZ[sol[0]]}.`, `As três primeiras são: ${sol.slice(0, 3).map(c => DIZ[c]).join(', ')}.`];
  return guarda[n] = { ...e, t: 'caminho', jogo: n, mundo: m, titulo: (n <= 70 ? MUNDOS[m].nome : 'Nível surpresa'), fala, exato, min: sol.length, sol, max: exato ? sol.length : Math.min(14, sol.length + 3), dicas,
    acerto: ['Hummm, que delícia!', 'Você manda muito bem!', 'Cheguei! Obrigada!', 'Que caminho lindo!', 'Isso é pensar em passos!'][n % 5] };
}
export const estrelas = (e, usou) => usou <= e.min ? 3 : usou <= e.min + 1 ? 2 : 1;
