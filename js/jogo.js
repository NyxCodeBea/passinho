// Joguinho da maçã: níveis criados por sorteio fixo (o nível 12 é sempre o mesmo) e sempre com solução.
export const POR_DIA = 10;
// Cada mundo abre com a fase da trilha que ensina aquele assunto.
export const MUNDOS = [
  { nome: 'Primeiros passos', diz: 'Chegue até a maçã', fase: 1 },
  { nome: 'Conta certa', diz: 'Use poucas ordens', fase: 2 },
  { nome: 'Caça ao bug', diz: 'Conserte o caminho', fase: 3 },
  { nome: 'Pegue a estrela', diz: 'Planeje antes de andar', fase: 3 },
  { nome: 'Setas em Python', diz: 'Escreva as ordens em código', fase: 4 },
  { nome: 'Caixinhas', diz: 'Guarde o número de passos', fase: 5 },
  { nome: 'Maçã falante', diz: 'Ande, guarde e use o print', fase: 6 },
  { nome: 'Labirinto', diz: 'Tudo da semana, em Python', fase: 7 },
  { nome: 'Conta nos passos', diz: 'Faça a conta dentro da ordem', fase: 8 },
  { nome: 'Caixinha que cresce', diz: 'Mude a caixinha no caminho', fase: 10 },
];
export const TOTAL = MUNDOS.length * 10;
export const mundoDe = n => Math.min(MUNDOS.length - 1, Math.floor((n - 1) / 10));
const D = { E: [-1, 0], C: [0, -1], B: [0, 1], D: [1, 0] };
const DIZ = { E: 'ir para a esquerda', C: 'subir', B: 'descer', D: 'ir para a direita' };
export const sorte = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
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
  // em Python: poucos trechos, para não digitar demais (o último número é o máximo de curvas)
  i => i ? [i < 5 ? 4 : 5, i < 5 ? 3 : 4, 2 + (i >> 1), 3 + (i >> 2), 5 + (i >> 1), 1, i < 8 ? 0 : 1, i < 4 ? 1 : 2] : [4, 3, 1, 2, 2, 0, 0, 0],
  i => [5, i < 4 ? 4 : 5, 3 + (i >> 1), 4, 8, 1, 0, 2],
  i => [5, i < 4 ? 4 : 5, 3 + (i >> 1), 4, 8, 1, i % 2, 3],
  i => [5, 5, 6 + (i >> 1), 6, 11, 3, 1, 4],
  i => [5, i < 4 ? 4 : 5, 3 + (i >> 1), 4, 8, 1, i < 7 ? 0 : 1, 3],
  i => [5, i < 4 ? 4 : 5, 3 + (i >> 1), 4, 9, 1, i < 7 ? 0 : 1, 3],
];
const guarda = {};
const CMD = { D: 'direita', E: 'esquerda', C: 'cima', B: 'baixo' };
const trechos = c => c.reduce((a, k) => { const u = a[a.length - 1]; u && u[0] === k ? u[1]++ : a.push([k, 1]); return a; }, []);
const linha = ([k, q], nome) => `${CMD[k]}(${nome || (q === 1 ? '' : q)})`;
const abrir = c => trechos(c).map(t => linha(t)).join('\n');
const FRASES = [['fruta = "maçã"', 'Peguei a maçã', 'print("Peguei a", fruta)', 'print("Peguei a", "fruta")'], ['sabor = "doce"', 'Que maçã doce', 'print("Que maçã", sabor)', 'print("Que maçã" sabor)'], ['nome = "Lia"', 'Cheguei, Lia', 'print("Cheguei,", nome)', 'print("Cheguei," "nome")']];
const usaCaixa = c => { const limpo = c.replace(/(["']).*?\1/g, '""').replace(/#.*/g, ''), nomes = [...limpo.matchAll(/^\s*([A-Za-zÀ-ÿ_]\w*)\s*=(?!=)/gm)].map(m => m[1]); return nomes.some(n => new RegExp('\\w+(?=\\()[^\\n]*(^|[^\\wÀ-ÿ])' + n + '(?![\\wÀ-ÿ])').test(limpo)); };
const usaNoPasso = c => { const limpo = c.replace(/#.*/g, ''), nomes = [...limpo.matchAll(/^\s*([A-Za-zÀ-ÿ_]\w*)\s*=(?!=)/gm)].map(m => m[1]); return nomes.some(n => new RegExp('(direita|esquerda|cima|baixo)\\(\\s*' + n + '\\s*\\)').test(limpo)); };

// Transforma o tabuleiro em desafio de código. Devolve null se este sorteio não servir.
function emCodigo(e, sol, m, i, n) {
  const tr = trechos(sol), pronto = abrir(sol), ultimo = e.estrelas.length ? ' Pegue a estrela antes.' : '';
  if (m === 4) {
    if (i === 2 && !tr.some(t => t[1] > 2)) return null;
    if (i >= 5 && i % 2) { // código com um passo errado
      const k = n % tr.length, ruim = tr.map((t, q) => q === k ? [t[0], t[1] + (t[1] > 1 ? -1 : 1)] : t), c = ruim.flatMap(([a, q]) => Array(q).fill(a));
      if (andar(e, c).ok) return null;
      return { inicio: ruim.map(t => linha(t)).join('\n'), solucao: pronto, fala: 'Este código tem um bug! Rode, veja onde eu paro e conserte.' + ultimo, dicas: ['Leia uma linha de cada vez e siga com o dedo no tabuleiro.', `O bug está na linha ${k + 1}.`] };
    }
    const fala = i === 0 ? 'As setas viraram Python! Escreva `direita()` e eu ando uma casa. Uma ordem por linha.'.replace('direita', CMD[sol[0]]) : i === 1 ? 'São quatro comandos: `direita()`, `esquerda()`, `cima()` e `baixo()`.' : i === 2 ? 'Atalho: um número nos parênteses anda várias casas. `direita(3)` anda três!' : i % 2 ? 'Escreva o meu caminho até a maçã.' + ultimo : 'Olhe as pedras e me diga por onde ir.' + ultimo;
    return { inicio: '', solucao: i < 2 ? sol.map(k => CMD[k] + '()').join('\n') : pronto, fala, dicas: [i < 2 ? 'Escreva um comando por linha. Os parênteses não podem faltar.' : 'Conte as casas de cada trecho reto.', `A primeira linha pode ser \`${i < 2 ? CMD[sol[0]] + '()' : linha(tr[0])}\`.`] };
  }
  if (m === 8) { // conta dentro dos parênteses
    const k = tr.findIndex(t => t[1] > 2), z = tr[k]?.[1]; if (k < 0) return null;
    const escreve = x => tr.map((t, q) => q === k ? `${CMD[t[0]]}(${x})` : linha(t)).join('\n'), certo = escreve(`${z - 1} + 1`);
    const b = { solucao: certo, regra: c => /(direita|esquerda|cima|baixo)\([^()\n]*\w\s*[+\-*]\s*\w/.test(c.replace(/#.*/g, '')) || `Cheguei! Agora faça uma conta dentro dos parênteses, como \`${CMD[tr[k][0]]}(${z - 1} + 1)\`.` };
    if (i >= 4 && i < 7) { const x = i % 2 ? `${z - 1} + 2` : `${z} - 1`, v = i % 2 ? z + 1 : z - 1; if (andar(e, tr.flatMap(([a, q], y) => Array(y === k ? v : q).fill(a))).ok) return null; return { ...b, inicio: escreve(x), fala: 'Há uma conta errada neste código. Rode, veja onde eu paro e conserte a conta!', dicas: ['Que linha tem a conta? Quantas casas ela anda hoje?', `A conta da linha ${k + 1} precisa dar ${z}.`] }; }
    return { ...b, inicio: '', fala: (i ? 'Escreva o caminho e use uma conta em um dos passos.' : `Cabe uma conta nos parênteses! \`${CMD[tr[k][0]]}(${z - 1} + 1)\` anda ${z} casas.`) + ultimo, dicas: ['Escolha o trecho mais comprido e troque o número por uma conta.', `Um dos passos pode ser \`${CMD[tr[k][0]]}(${z - 1} + 1)\`.`] };
  }
  if (m === 9) { // a caixinha muda no meio do caminho
    let a = -1, b = -1; for (let x = 0; x < tr.length && a < 0; x++) for (let y = x + 1; y < tr.length; y++) if (tr[x][1] !== tr[y][1]) { a = x; b = y; break; }
    if (a < 0) return null; const nome = ['passos', 'casas', 'pulos'][n % 3], q1 = tr[a][1], q2 = tr[b][1], muda = `${nome} = ${nome} ${q2 > q1 ? '+' : '-'} ${Math.abs(q2 - q1)}`;
    const monta = meio => [`${nome} = ${q1}`, ...tr.flatMap((t, x) => x === a ? [linha(t, nome)] : x === b ? [meio, linha(t, nome)] : [linha(t)])].join('\n'), certo = monta(muda);
    const g = { solucao: certo, regra: c => !usaNoPasso(c) ? 'Cheguei! Agora use a caixinha nos parênteses.' : /^\s*([A-Za-zÀ-ÿ_]\w*)\s*([+\-*]=|=[^\n]*(^|[^\w])\1(?!\w))/m.test(c.replace(/#.*/g, '')) || `Cheguei! Agora mude a caixinha no caminho, como \`${muda}\`.` };
    if (i >= 4 && i < 7) { const v = Math.abs(q2 - q1), ruim = q2 > q1 ? q1 - v : q1 + v; if (ruim < 0 || andar(e, tr.flatMap(([d, q], x) => Array(x === b ? ruim : q).fill(d))).ok) return null; return { ...g, inicio: monta(muda.replace(q2 > q1 ? ' + ' : ' - ', q2 > q1 ? ' - ' : ' + ')), fala: 'A caixinha muda no meio do caminho, mas para o lado errado. Conserte!', dicas: ['Quanto a caixinha guarda depois da linha que muda?', `No segundo uso, ela precisa valer ${q2}.`] }; }
    return { ...g, inicio: i < 4 ? `${nome} = ${q1}\n` : '', fala: (i ? 'Use a mesma caixinha em dois trechos, mudando o valor no meio.' : `A caixinha pode mudar no caminho: \`${muda}\`. Use antes do segundo trecho!`) + ultimo, dicas: ['Ande com a caixinha, mude o valor e ande de novo com ela.', `A linha do meio é \`${muda}\`.`] };
  }
  const iguais = tr.filter((t, a) => t[1] > 1 && tr.some((u, b) => a !== b && u[1] === t[1])), q = iguais[0]?.[1];
  if (m === 5) {
    if (!q) return null;
    const nome = ['passos', 'casas', 'pulos'][n % 3], corpo = tr.map(t => linha(t, t[1] === q ? nome : '')).join('\n'), certo = `${nome} = ${q}\n${corpo}`;
    const base = { solucao: certo, regra: c => usaNoPasso(c) || `Cheguei! Mas falta usar a caixinha: ponha o nome dela nos parênteses, como \`${linha(tr.find(t => t[1] === q), nome)}\`.` };
    if (i < 4) return { ...base, inicio: `${nome} = ${q}\n`, fala: i ? `Use a caixinha \`${nome}\` nos parênteses.` : `A caixinha \`${nome}\` guarda ${q}. Então \`${linha(tr.find(t => t[1] === q), nome)}\` anda ${q} casas! Número não leva aspas.`, dicas: [`Onde você poria o número ${q}, escreva \`${nome}\`.`, `Uma das linhas é \`${linha(tr.find(t => t[1] === q), nome)}\`.`] };
    if (i < 7) {
      const x = q === 2 ? 1 : q - 1, c = tr.flatMap(([a, z]) => Array(z === q ? x : z).fill(a)); if (andar(e, c).ok) return null;
      return { ...base, inicio: `${nome} = ${x}\n${corpo}`, fala: 'O caminho está certo, mas o número guardado está errado. Mude só a primeira linha!', dicas: ['Conte as casas do primeiro trecho reto.', `A caixinha precisa guardar ${q}.`] };
    }
    return { ...base, inicio: '', fala: 'Agora a caixinha é sua! Dê um nome, guarde um número e use para andar.', dicas: ['Dois trechos deste caminho têm o mesmo tamanho. Guarde esse número.', `Comece com \`${nome} = ${q}\`.`] };
  }
  const [caixa, quer, diz, torto] = FRASES[n % 3];
  if (m === 6) {
    const regra = (c, r) => !r.saida.trim() ? `Cheguei! Agora falta me fazer dizer: ${quer}.` : r.saida.trim() !== quer ? `Cheguei, mas eu precisava dizer: ${quer}.` : usaCaixa(c) || 'Falei certo! Mas use a caixinha dentro do `print`.';
    const certo = `${caixa}\n${pronto}\n${diz}`;
    if (i % 3 === 2) return { solucao: certo, regra, inicio: `${caixa}\n${pronto}\n${torto}`, fala: `O caminho está certo, mas o \`print\` tem um bug. Quero dizer: ${quer}.`, dicas: ['Olhe a última linha com calma.', 'Caixinha não leva aspas, e uma vírgula separa a frase da caixinha.'] };
    return { solucao: certo, regra, inicio: `${caixa}\n`, fala: `Chegue à maçã e diga: ${quer}. Use a caixinha!${ultimo}`, dicas: ['Primeiro as linhas do caminho. Por último, o `print`.', `A última linha é \`${diz}\`.`] };
  }
  const comBug = i % 3 === 1, k = n % tr.length, nome = 'passos', maior = Math.max(...tr.map(t => t[1])), certo = `${nome} = ${maior}\n${tr.map(t => linha(t, t[1] === maior ? nome : '')).join('\n')}\nprint("Que delícia!")`;
  if (maior < 2) return null;
  const regra = (c, r) => !usaNoPasso(c) ? 'Cheguei! Agora use uma caixinha em pelo menos um dos passos.' : r.saida.trim() ? true : 'Cheguei! Falta um `print` para eu comemorar.';
  if (comBug) {
    const ruim = tr.map((t, z) => z === k ? [t[0], t[1] === maior ? t[1] : t[1] + 1] : t), troca = tr[k][1] === maior ? ruim.map((t, z) => z === k ? [{ D: 'E', E: 'D', C: 'B', B: 'C' }[t[0]], t[1]] : t) : ruim;
    if (andar(e, troca.flatMap(([a, z]) => Array(z).fill(a))).ok) return null;
    return { solucao: certo, regra, inicio: `${nome} = ${maior}\n${troca.map((t, z) => linha(t, tr[z][1] === maior ? nome : '')).join('\n')}\nprint("Que delícia!")`, fala: 'Há um bug escondido neste código. Pegue a estrela, chegue à maçã e comemore!', dicas: ['Rode uma vez e veja em que linha eu me perco.', `Confira a linha ${k + 2}.`] };
  }
  return { solucao: certo, regra, inicio: '', fala: 'Desafio! Pegue a estrela, chegue à maçã, use uma caixinha para andar e comemore com `print`.', dicas: ['Faça só o caminho primeiro. Depois troque um número pela caixinha.', `O caminho pode começar com \`${linha(tr[0])}\`.`] };
}

export function nivel(n) {
  if (guarda[n]) return guarda[n];
  const m = n <= TOTAL ? mundoDe(n) : [7, 5, 6, 3][n % 4], i = n <= TOTAL ? (n - 1) % 10 : 6 + n % 4, [w, h, np, lo, hi, cv, ne, cmax = 99] = REGRA[m](i), conserta = m === 2, cod = m >= 4;
  let e, sol, extra;
  for (let s = 0; ; s++) {
    const r = sorte((m >= 4 ? n * 104729 : n * 7919) + s), casas = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) casas.push([x, y]);
    for (let a = casas.length - 1; a > 0; a--) { const j = Math.floor(r() * (a + 1)); [casas[a], casas[j]] = [casas[j], casas[a]]; }
    e = { w, h, ini: casas[0], fim: casas[1], estrelas: casas.slice(2, 2 + ne), pedras: casas.slice(2 + ne, 2 + ne + np) };
    sol = menor(e); const folga = s > 4000 ? 1 : 0;
    if (!sol || sol.length < lo - folga || sol.length > hi || curvas(sol) < cv - folga || curvas(sol) > cmax) continue;
    if (!cod && n > 3 && retoLivre({ ...e, estrelas: [] }) && !ne) continue;
    if (ne && sol.length <= menor({ ...e, estrelas: [] }).length && s < 4000) continue;
    if (cod) { extra = emCodigo(e, sol, m, i, n); if (!extra) continue; }
    if (conserta) {
      const tipo = ['sobra', 'troca', 'falta'][n % 3], k = 1 + Math.floor(r() * (sol.length - 2)), c = [...sol], outra = [...'EDCB'].filter(q => q !== sol[k]);
      const q = outra[Math.floor(r() * 3)];
      if (tipo === 'sobra') c.splice(k, 0, q); else if (tipo === 'troca') c[k] = q; else c.splice(k, 1);
      if (andar(e, c).ok) continue; // o bug precisa ser bug de verdade
      Object.assign(e, { cmds: c, bugTipo: tipo, bugEm: k });
    }
    break;
  }
  const base = { ...e, t: 'caminho', jogo: n, mundo: m, titulo: n <= TOTAL ? MUNDOS[m].nome : 'Nível surpresa', min: sol.length, sol,
    acerto: ['Hummm, que delícia!', 'Você manda muito bem!', 'Cheguei! Obrigada!', 'Que caminho lindo!', 'Isso é pensar em passos!'][n % 5] };
  if (cod) return guarda[n] = { ...base, cod: true, max: 80, exato: false, ...extra };
  const exato = m === 1;
  const fala = conserta ? 'Há um bug nestas ordens! Toque em uma seta para tirar e ponha outra no lugar.' : exato ? `Desta vez, você só tem ${sol.length} ordens. Pense antes!` : ne ? 'Pegue a estrela primeiro. Depois, a maçã!' : ['Me leve até a maçã!', 'Que fome! Qual é o caminho?', 'Desvie das pedras e chegue à maçã.'][n % 3];
  const bug = conserta && { sobra: 'Há uma ordem sobrando. Tire a ordem ', troca: 'Uma seta aponta para o lado errado. É a ordem ', falta: 'Falta uma ordem logo depois da ordem ' }[e.bugTipo] + (e.bugTipo === 'falta' ? e.bugEm : e.bugEm + 1) + '.';
  const dicas = conserta ? ['Siga as setas com o dedo, desde o começo, até algo dar errado.', bug] : [ne ? 'Olhe onde está a estrela e pense no caminho até lá.' : 'Olhe as pedras primeiro e procure por onde dá para passar.', `Comece por ${DIZ[sol[0]]}.`, `As três primeiras são: ${sol.slice(0, 3).map(c => DIZ[c]).join(', ')}.`];
  return guarda[n] = { ...base, fala, exato, max: exato ? sol.length : Math.min(14, sol.length + 3), dicas };
}
export const estrelas = (e, usou) => usou <= e.min ? 3 : usou <= e.min + 1 ? 2 : 1;
