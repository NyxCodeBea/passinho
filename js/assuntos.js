// Problemas do método. Cada assunto tem 7 degraus, e cada degrau cria um problema novo a cada vez:
// 1 prever, 2 acompanhar, 3 ordenar, 4 consertar, 5 completar, 6 mudar, 7 escrever do zero.
// O mesmo sorteio (semente) recria sempre o mesmo problema. "folga" (0 a 2) deixa um pouco mais difícil.
import { andar, menor, sorte } from './jogo.js';
export const DEGRAUS = ['', 'Prever', 'Acompanhar', 'Ordenar', 'Consertar', 'Completar', 'Mudar', 'Do zero'];
export const ASSUNTOS = {
  setas: { nome: 'Dar ordens claras', fase: 1 },
  rotina: { nome: 'Ordem e bugs', fase: 3 },
  print: { nome: 'Mostrar com print', fase: 4, cod: true },
  caixinha: { nome: 'Guardar na caixinha', fase: 5, cod: true },
  juntar: { nome: 'Juntar frase e caixinha', fase: 6, cod: true },
  misto: { nome: 'Escolher o que usar', fase: 6, cod: true, misto: true },
};
export const DA_FASE = { 1: 'setas', 2: 'rotina', 3: 'rotina', 4: 'print', 5: 'caixinha', 6: 'juntar' };

const linhas = s => s.replace(/\r/g, '').trim().split('\n').map(l => l.trim());
const saiu = (r, q) => linhas(r.saida).join('\n') === q.join('\n');
const limpo = c => c.replace(/#.*/g, '').replace(/(["']).*?\1/g, '""');
const guarda = (c, k) => new RegExp('^\\s*' + k + '\\s*=(?!=)', 'm').test(c);
const mostra = (c, k) => new RegExp('print(?=\\()[^\\n]*(^|[^\\wÀ-ÿ])' + k + '(?![\\wÀ-ÿ])').test(limpo(c));
const um = (r, l) => l[Math.floor(r() * l.length)];
const varios = (r, l, n) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };

const FRASES = ['Bom dia', 'Boa noite', 'Vamos lá', 'Que dia lindo', 'Cheguei', 'Hora do café', 'Já volto', 'Parabéns', 'Até amanhã', 'Eu consigo', 'Que fome', 'Está pronto', 'Muito bem', 'Bom descanso'];
const CAIXAS = [
  ['cor', ['rosa', 'azul', 'verde', 'lilás', 'amarela'], 'Minha cor é', 'Eu gosto de'], ['fruta', ['uva', 'manga', 'pera', 'amora', 'banana'], 'Hoje comi', 'Quero mais'],
  ['cidade', ['Lisboa', 'Recife', 'Paris', 'Natal', 'Roma'], 'Vou para', 'Sonhei com'], ['bicho', ['gata', 'coruja', 'tartaruga', 'coelha', 'baleia'], 'Eu vi uma', 'Desenhei uma'],
  ['doce', ['pudim', 'quindim', 'bolo', 'sorvete', 'brigadeiro'], 'Hoje tem', 'Acabou o'], ['flor', ['tulipa', 'orquídea', 'margarida', 'violeta'], 'Ganhei uma', 'Reguei a'],
  ['cliente', ['Lia', 'Nina', 'Duda', 'Clara', 'Malu'], 'Bom dia,', 'Obrigada,'], ['amiga', ['Bela', 'Rita', 'Luna', 'Sol', 'Eva'], 'Oi,', 'Até logo,'], ['dia', ['segunda', 'terça', 'quinta', 'sexta'], 'Te vejo na', 'A entrega é na'],
];
const caixa = r => { const [k, v, f, g] = um(r, CAIXAS), [a, b, c] = varios(r, v, 3); return { k, a, b, c, f, g }; };
const P = s => `print("${s}")`;
const lista = q => q.map(x => `**${x}**`).join(' e depois ');

// ---------- tabuleiro ----------
const NOME = { D: 'Direita', E: 'Esquerda', C: 'Cima', B: 'Baixo' };
function mesa(r, folga, { estrela = 0, min = 3, max = 5 } = {}) {
  for (;;) {
    const w = folga > 1 ? 5 : 4, h = folga ? 4 : 3, cs = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) cs.push([x, y]);
    const c = varios(r, cs, cs.length), m = { w, h, ini: c[0], fim: c[1], estrelas: c.slice(2, 2 + estrela), pedras: c.slice(2 + estrela, 4 + estrela + folga) }, sol = menor(m);
    if (sol && sol.length >= min && sol.length <= max + folga && new Set(sol).size > 1) return { m, sol };
  }
}
const SETAS = {
  1: (r, f) => { for (;;) {
    const { m, sol } = mesa(r, f), v = Math.floor(r() * 3); let c = [...sol];
    if (v === 1) c.pop(); if (v === 2) c[Math.floor(r() * c.length)] = um(r, [...'DECB']);
    const a = andar(m, c), certo = a.ok ? 0 : a.bate !== undefined ? 2 : 1; if (certo !== v) continue;
    return { t: 'escolha', titulo: 'Onde eu vou parar?', fala: 'Siga as ordens com o dedo, sem me mexer. O que acontece?', tab: m, cmds: c, opcoes: ['Chego à maçã', 'Paro antes da maçã', 'Bato ou saio do tabuleiro'], certo,
      porque: [`As ${c.length} ordens levam direitinho até a maçã.`, 'As ordens acabam antes de eu chegar à maçã.', `Na ordem ${(a.bate ?? 0) + 1} não há casa livre daquele lado.`][certo], dicas: ['Em que casa eu fico depois da primeira ordem?', 'Faça uma ordem por vez e pare se houver pedra.'] };
  } },
  2: (r, f) => { const { m, sol } = mesa(r, f, { min: 4, max: 6 }), k = 2 + Math.floor(r() * (sol.length - 2)), p = andar(m, sol).passos[k - 1];
    return { t: 'casa', titulo: 'Onde eu estou agora?', fala: `Toque na casa onde eu estou depois da ordem ${k}.`, tab: m, cmds: sol, ate: k, certo: p, porque: `Conte só as primeiras ${k} ordens, uma casa para cada uma.`, dicas: ['Onde eu estava antes de começar?', `São só ${k} ordens. As outras ainda não aconteceram.`] }; },
  3: (r, f) => { const { m, sol } = mesa(r, f), certa = sol.map(c => NOME[c]); if (certa.length > 5) return SETAS[3](r, f);
    return { t: 'ordem', titulo: 'Arrume as ordens', fala: 'As ordens certas estão aqui, mas embaralhadas. Me leve até a maçã!', tab: m, itens: certa, valido: s => andar(m, s.map(x => Object.keys(NOME).find(k => NOME[k] === x))).ok, porque: 'Cada ordem precisa de uma casa livre naquela hora.', dicas: ['Qual lado está livre na primeira casa?', `A primeira ordem pode ser ${certa[0]}.`] }; },
  4: (r, f) => { for (;;) {
    const { m, sol } = mesa(r, f), k = Math.floor(r() * sol.length), c = [...sol]; c[k] = um(r, [...'DECB'].filter(q => q !== sol[k])); if (andar(m, c).ok) continue;
    const outros = c.some((_, i) => i !== k && [...'DECB'].some(q => andar(m, c.map((z, j) => j === i ? q : z)).ok)); if (outros) continue;
    return { t: 'erro', titulo: 'Qual ordem está errada?', fala: 'Uma destas ordens tem um bug. Toque nela.', tab: m, itens: c.map(x => NOME[x]), certo: k, porque: `A ordem ${k + 1} devia ser ${NOME[sol[k]]}.`, dicas: ['Onde eu começo a me afastar do caminho?', 'Troque uma ordem de cada vez, na sua cabeça.'] };
  } },
  5: (r, f) => { const { m, sol } = mesa(r, f), k = Math.floor(r() * sol.length); return { t: 'caminho', titulo: 'Falta uma ordem', fala: 'Esqueceram uma ordem. Tire e ponha o que precisar.', ...m, cmds: sol.filter((_, i) => i !== k), max: sol.length + 3, sol, dicas: ['Onde eu paro com estas ordens?', `Falta uma ordem ${NOME[sol[k]]}.`] }; },
  6: (r, f) => { for (;;) { const { m, sol } = mesa(r, f), ps = andar(m, sol).passos, alvo = um(r, [...'DECB'].map(q => andar(m, [...sol, q]).passos[sol.length]).filter(Boolean)); if (!alvo || (alvo[0] === m.ini[0] && alvo[1] === m.ini[1]) || ps.slice(0, -1).some(p => p[0] === alvo[0] && p[1] === alvo[1])) continue;
    const n = { ...m, fim: alvo }, s2 = menor(n); if (!s2 || s2.length < 2) continue;
    return { t: 'caminho', titulo: 'A maçã mudou', fala: 'Estas ordens eram de outra maçã. Mude!', ...n, cmds: sol, max: sol.length + 4, sol: s2, dicas: ['Até que ordem o caminho ainda serve?', `O caminho novo pode começar com ${NOME[s2[0]]}.`] }; } },
  7: (r, f) => { const { m, sol } = mesa(r, Math.min(2, f + 1), { min: 4, max: 6 }); return { t: 'caminho', titulo: 'Sozinha até a maçã', fala: 'Monte o caminho inteiro!', ...m, max: sol.length + 4, sol, dicas: ['Que lado está livre no começo?', `Comece com ${NOME[sol[0]]}.`] }; },
};
// ---------- rotina ----------
const ROTINAS = [
  ['Lavar o cabelo', ['Molhar o cabelo', 'Pôr o xampu', 'Esfregar', 'Enxaguar', 'Secar com a toalha']], ['Fazer um café', ['Ferver a água', 'Passar a água no pó', 'Servir na xícara', 'Beber o café']],
  ['Postar uma foto', ['Tirar a foto', 'Escolher a foto no app', 'Escrever a legenda', 'Tocar em publicar']], ['Mandar um presente', ['Comprar o presente', 'Embrulhar', 'Escrever o endereço no pacote', 'Entregar no correio']],
  ['Lavar a roupa', ['Pôr a roupa na máquina', 'Ligar a máquina', 'Tirar a roupa molhada', 'Pendurar no varal', 'Guardar a roupa seca']], ['Fazer um ovo', ['Esquentar a frigideira', 'Quebrar o ovo nela', 'Esperar fritar', 'Pôr no prato', 'Comer']],
  ['Pintar a unha', ['Tirar o esmalte velho', 'Passar a base', 'Passar a cor', 'Esperar secar']], ['Pegar um ônibus', ['Ir até o ponto', 'Dar sinal', 'Subir no ônibus', 'Descer na sua parada']],
  ['Plantar uma flor', ['Encher o vaso de terra', 'Abrir um buraquinho', 'Pôr a semente', 'Cobrir a semente', 'Regar']], ['Ver um filme', ['Ligar a TV', 'Abrir o app', 'Escolher o filme', 'Tocar em assistir']],
  ['Fazer uma ligação', ['Desbloquear o celular', 'Abrir os contatos', 'Escolher a pessoa', 'Tocar em ligar', 'Conversar']], ['Tomar um banho', ['Tirar a roupa', 'Abrir o chuveiro', 'Passar o sabonete', 'Enxaguar o corpo', 'Se secar']],
];
const PREVER = [
  ['Apagar a luz, depois ler o livro.', ['Leio no escuro', 'Leio normalmente', 'A luz acende sozinha'], 0, 'Quando chega a vez do livro, a luz já está apagada.'], ['Fechar a torneira, depois encher o copo.', ['O copo enche', 'O copo fica vazio', 'O copo quebra'], 1, 'A torneira fechou antes, então não sai água.'],
  ['Enviar a mensagem, depois escrever o texto.', ['Vai o texto completo', 'Vai uma mensagem vazia', 'O celular espera'], 1, 'Na hora de enviar, ainda não havia texto.'], ['Pôr açúcar, mexer, provar.', ['O suco está doce', 'O suco está sem açúcar', 'O copo está vazio'], 0, 'O açúcar entrou e foi misturado antes de provar.'],
  ['Trancar a porta, depois tentar sair por ela.', ['Saio normalmente', 'A porta abre sozinha', 'Não consigo sair'], 2, 'A porta foi trancada antes de você passar.'], ['Guardar a blusa, abrir a mala, viajar.', ['A blusa ficou fora da mala', 'A blusa foi na mala', 'A mala ficou em casa'], 0, 'A mala só abriu depois que a blusa já tinha sido guardada em outro lugar.'],
  ['Carregar o celular, tirar da tomada, ligar para a mãe.', ['O celular está sem bateria', 'A ligação funciona', 'A tomada faz a ligação'], 1, 'O celular carregou antes de sair da tomada.'], ['Comer o bolo, depois tirar foto do bolo.', ['A foto mostra o bolo inteiro', 'A foto mostra o prato vazio', 'O bolo volta'], 1, 'Quando a foto foi tirada, o bolo já tinha acabado.'],
];
const ESTADOS = [['A luz começa apagada.', 'A luz está', { 'Apertar o botão': s => s === 'acesa' ? 'apagada' : 'acesa' }, ['apagada', 'acesa']], ['A porta começa fechada.', 'A porta está', { 'Abrir a porta': () => 'aberta', 'Fechar a porta': () => 'fechada' }, ['fechada', 'aberta']], ['O copo começa vazio.', 'O copo está', { 'Encher o copo': () => 'cheio', 'Beber tudo': () => 'vazio' }, ['vazio', 'cheio']]];
const ROTINA = {
  1: r => { const [s, opcoes, certo, porque] = um(r, PREVER); return { t: 'escolha', titulo: 'O que vai acontecer?', fala: `As ordens são: ${s}`, opcoes, certo, porque, dicas: ['O que já aconteceu quando chega a segunda ordem?', 'Imagine a cena, um passo por vez.'] }; },
  2: (r, f) => { const [ini, perg, atos, ops] = um(r, ESTADOS), n = 3 + (f > 0), ls = [], passos = []; let s = ops[0];
    for (let i = 0; i < n; i++) { const a = um(r, Object.keys(atos)); s = atos[a](s); ls.push(a); passos.push({ linha: i, pergunta: perg, ops, certo: s }); }
    return { t: 'acompanhar', titulo: 'Passo a passo', fala: ini + ' Me conte como ela fica depois de cada passo.'.replace('ela', ini.startsWith('O') ? 'ele' : 'ela'), linhas: ls, passos, porque: 'Cada passo muda o que o anterior deixou.', dicas: ['Como estava antes deste passo?', 'Olhe só o passo marcado.'] }; },
  3: r => { const [n, itens] = um(r, ROTINAS); return { t: 'ordem', titulo: 'Coloque em ordem', fala: `Como se faz? ${n}.`, itens, porque: 'Cada passo só funciona depois do anterior.', dicas: ['O que precisa estar pronto antes de tudo?', `O primeiro passo é “${itens[0]}”.`] }; },
  4: r => { const [n, l] = um(r, ROTINAS), de = Math.floor(r() * l.length), pode = l.map((_, i) => i).filter(i => Math.abs(i - de) >= 2), para = um(r, pode); if (para === undefined) return ROTINA[4](r); const a = l.filter((_, i) => i !== de); a.splice(para, 0, l[de]);
    return { t: 'erro', titulo: 'Ache o bug', fala: `${n}: um passo está no lugar errado. Toque nele.`, itens: a, certo: para, porque: `“${l[de]}” ${de ? `vem logo depois de “${l[de - 1]}”` : 'é o primeiro passo'}.`, dicas: ['Qual passo não dá para fazer naquela hora?', 'Tire um passo da lista e veja se o resto faz sentido.'] }; },
  5: r => { const [a, b, c] = varios(r, ROTINAS, 3), k = 1 + Math.floor(r() * (a[1].length - 2)); return { t: 'escolha', titulo: 'O que falta aqui?', fala: `${a[0]}: que passo entra no espaço?`, codigo: a[1].map((x, i) => `${i + 1}. ${i === k ? '...' : x}`).join('\n'), opcoes: [a[1][k], um(r, b[1]), um(r, c[1])], certo: 0, porque: `Depois de “${a[1][k - 1]}” vem “${a[1][k]}”.`, dicas: ['O que o passo de baixo precisa para funcionar?', 'Leia a lista em voz alta com cada opção.'] }; },
  6: (r, f) => ({ ...SETAS[6](r, Math.min(2, f + 1)), titulo: 'Mude o caminho' }),
  7: (r, f) => { const { m, sol } = mesa(r, Math.min(2, f + 1), { estrela: 1, min: 4, max: 7 }); return { t: 'caminho', titulo: 'Estrela e maçã', fala: 'Primeiro a estrela, depois a maçã!', ...m, max: sol.length + 4, sol, dicas: ['Como você chega só até a estrela?', `Comece com ${NOME[sol[0]]}.`] }; },
};
// ---------- print ----------
const quer = (q, c) => (r, cod) => !saiu(r, q) ? `Ainda não apareceu o que eu pedi. Eu esperava: ${q.join(' / ')}.` : c ? c(cod) : true;
const PRINT = {
  1: (r, f) => { const [a, b] = varios(r, FRASES, 2); if (!f && r() < .5) return { t: 'escolha', titulo: 'O que vai aparecer?', fala: 'Leia o código e adivinhe antes de rodar.', codigo: P(a), opcoes: [P(a), a, `"${a}"`], certo: 1, porque: 'Só aparece o que está entre as aspas, sem as aspas.', dicas: ['As aspas aparecem na tela?', 'O `print` é a ordem. Ele não aparece.'] };
    return { t: 'escolha', titulo: 'O que vai aparecer?', fala: 'São duas ordens. O que aparece na tela?', codigo: `${P(a)}\n${P(b)}`, opcoes: [`${a}\n${b}`, `${b}\n${a}`, `${a} ${b}`], certo: 0, porque: 'Cada `print` mostra a sua frase em uma linha nova, de cima para baixo.', dicas: ['Qual linha eu leio primeiro?', 'Cada `print` começa uma linha nova.'] }; },
  2: (r, f) => { const q = varios(r, FRASES, 2 + (f > 0)); return { t: 'acompanhar', cod: true, titulo: 'Linha por linha', fala: 'Olhe a linha marcada. O que ela mostra na tela?', linhas: q.map(P), passos: q.map((x, i) => ({ linha: i, pergunta: 'Aparece', ops: varios(r, [x, `"${x}"`, q[(i + 1) % q.length]], 3), certo: x })), porque: 'Cada linha mostra só a própria frase, sem as aspas.', dicas: ['O que está entre as aspas desta linha?', 'As aspas não aparecem.'] }; },
  3: (r, f) => { const q = varios(r, FRASES, 3 + (f > 1)); return { t: 'ordem', mono: true, titulo: 'Linhas embaralhadas', fala: `Quero ver, nesta ordem: ${q.join(', ')}.`, itens: q.map(P), porque: 'O Python lê de cima para baixo, então a primeira frase fica em cima.', dicas: ['Qual frase deve aparecer primeiro?', 'A linha de cima roda antes.'] }; },
  4: (r, f) => { const [a, b] = varios(r, FRASES, 2), q = [a, ...(f ? [b] : [])], [ruim, dica] = um(r, [[`print("${a})`, 'Quantas aspas há nesta linha? Elas andam em par.'], [`print("${a}"`, 'O parêntese que abriu também fechou?'], [`Print("${a}")`, 'Todas as letras da ordem são minúsculas?'], [`print(${a}")`, 'Onde a frase começa? O que marca o começo?']]);
    return { t: 'codigo', titulo: 'Conserte o bug', enunciado: `Este código tem um bug. Conserte para aparecer ${lista(q)}.`, inicio: ruim + (f ? '\n' + P(b) : ''), confere: quer(q), solucao: q.map(P).join('\n'), dicas: [dica], porque: 'A linha precisa de `print` minúsculo, dois parênteses e duas aspas.' }; },
  5: r => { const a = um(r, FRASES); return { t: 'completar', titulo: 'Complete a linha', fala: `Monte a linha que mostra: ${a}.`, partes: ['print', null, null, null], pecas: ['(', ')', `"${a}"`, a], certo: ['(', `"${a}"`, ')'], porque: 'A frase vai entre aspas, e as aspas vão dentro dos parênteses.', dicas: ['O que vem logo depois de `print`?', 'Frase leva aspas.'] }; },
  6: (r, f) => { const [a, b, c] = varios(r, FRASES, 3), q = f ? [a, c, b] : [a, c]; return { t: 'codigo', titulo: 'Mude o código', enunciado: `Este código funciona, mas eu quero ver ${lista(q)}. Mude o que precisar.`, inicio: `${P(a)}\n${P(b)}`, confere: quer(q), solucao: q.map(P).join('\n'), linhas: 3, dicas: [f ? 'Que linha falta, e em que lugar ela entra?' : 'Qual das linhas já está certa?'], porque: 'Você só troca o que está entre as aspas ou põe uma linha no lugar certo.' }; },
  7: (r, f) => { const q = varios(r, FRASES, 2 + (f > 0)); return { t: 'codigo', plano: true, titulo: 'Sozinha, do zero', enunciado: `Faça aparecer, uma embaixo da outra: ${q.map(x => `**${x}**`).join(', ')}.`, inicio: '', confere: quer(q), solucao: q.map(P).join('\n'), modelo: q.map(x => `Mostrar ${x}`), linhas: 4, dicas: ['Quantas linhas precisam aparecer? E quantas ordens isso pede?'], porque: 'Cada linha na tela pede um `print`.' }; },
};
// ---------- caixinha ----------
const CAIXINHA = {
  1: r => { const { k, a, b } = caixa(r), v = Math.floor(r() * 3);
    if (v === 0) return { t: 'escolha', titulo: 'O que vai aparecer?', fala: 'Leia o código e adivinhe antes de rodar.', codigo: `${k} = "${a}"\nprint(${k})`, opcoes: [k, a, `${k} = ${a}`], certo: 1, porque: `Sem aspas, o \`print\` abre a caixinha ${k} e mostra o que há dentro.`, dicas: ['Dentro do `print` há aspas?', 'Sem aspas, eu abro a caixinha.'] };
    if (v === 1) return { t: 'escolha', titulo: 'O que vai aparecer?', fala: 'Cuidado com as aspas!', codigo: `${k} = "${a}"\nprint("${k}")`, opcoes: [k, a, `"${a}"`], certo: 0, porque: `Com aspas, ${k} é só uma palavra, e a caixinha fica fechada.`, dicas: ['Olhe bem o que está dentro do `print`.', 'Com aspas é frase, sem aspas é caixinha.'] };
    return { t: 'escolha', titulo: 'O que vai aparecer?', fala: 'A caixinha mudou no meio do caminho.', codigo: `${k} = "${a}"\n${k} = "${b}"\nprint(${k})`, opcoes: [a, b, `${a} ${b}`], certo: 1, porque: 'A caixinha guarda só a última coisa que você pôs nela.', dicas: ['O que acontece com o que estava guardado?', 'Leia de cima para baixo.'] }; },
  2: (r, f) => { const { k, a, b } = caixa(r); let o; do { o = caixa(r); } while (o.k === k); const ls = [`${k} = "${a}"`, `${o.k} = "${o.a}"`, `${k} = "${b}"`, `print(${k})`], ops = varios(r, [a, b, o.a], 3);
    return { t: 'acompanhar', cod: true, titulo: 'Siga a caixinha', fala: `Olhe a linha marcada. O que a caixinha ${k} guarda depois dela?`, linhas: ls, passos: [[0, a], [1, a], [2, b], [3, b]].slice(f ? 0 : 0).map(([i, c]) => ({ linha: i, pergunta: i === 3 ? 'Aparece' : k + ' guarda', ops, certo: c })), porque: `A caixinha ${k} só muda nas linhas que começam com ${k} =.`, dicas: [`Esta linha mexe em ${k} ou em outra caixinha?`, 'Se a linha não mexe nela, continua igual.'] }; },
  3: r => { const { k, a, b } = caixa(r); return { t: 'ordem', mono: true, titulo: 'Linhas embaralhadas', fala: `Quero ver ${a} e depois ${b}, usando a mesma caixinha.`, itens: [`${k} = "${a}"`, `print(${k})`, `${k} = "${b}"`, `print(${k})`], porque: 'Primeiro guarda e mostra. Só depois troca e mostra de novo.', dicas: ['O que precisa estar guardado antes do primeiro `print`?', `Comece com ${k} = "${a}".`] }; },
  4: r => { const { k, a } = caixa(r), [ruim, dica] = um(r, [[`${k} = "${a}"\nprint("${k}")`, `Rode e veja o que aparece. Por que não foi ${a}?`], [`${k} = "${a}"\nprint(${k}s)`, 'O nome da caixinha está igual nas duas linhas?'], [`"${a}" = ${k}\nprint(${k})`, 'O que fica à esquerda do sinal =, o nome ou o conteúdo?'], [`${k} = ${a}\nprint(${k})`, 'O que marca uma frase em Python?'], [`print(${k})\n${k} = "${a}"`, 'Dá para abrir uma caixinha antes de criar?']]);
    return { t: 'codigo', titulo: 'Conserte o bug', enunciado: `Era para aparecer **${a}**, usando a caixinha **${k}**. Ache o bug e conserte.`, inicio: ruim, confere: quer([a], c => (guarda(c, k) && mostra(c, k)) || `Apareceu certo! Agora faça isso com a caixinha ${k}.`), solucao: `${k} = "${a}"\nprint(${k})`, dicas: [dica], porque: 'Nome à esquerda, conteúdo entre aspas à direita, e depois mostrar pelo nome.' }; },
  5: r => { const { k, a } = caixa(r); return { t: 'completar', titulo: 'Complete o código', fala: `Guarde ${a} na caixinha ${k} e mostre.`, partes: [null, ' = ', null, '\nprint(', null, ')'], pecas: [k, `"${a}"`, k, `"${k}"`], certo: [k, `"${a}"`, k], porque: 'O nome não leva aspas. O que é guardado, sim.', dicas: ['Qual lado do = é o nome?', 'No `print`, use o nome sem aspas.'] }; },
  6: (r, f) => { const { k, a, b } = caixa(r), q = f ? [a, b] : [b]; return { t: 'codigo', titulo: 'Mude o código', enunciado: f ? `Hoje aparece só ${a}. Mude para aparecer ${lista(q)}, com a mesma caixinha.` : `Hoje aparece ${a}. Mude para aparecer **${b}**, sem mexer na linha do print.`, inicio: `${k} = "${a}"\nprint(${k})`, linhas: 4, confere: quer(q, c => mostra(c, k) || `Apareceu certo! Mas continue mostrando a caixinha ${k}, sem aspas.`), solucao: f ? `${k} = "${a}"\nprint(${k})\n${k} = "${b}"\nprint(${k})` : `${k} = "${b}"\nprint(${k})`, dicas: [f ? 'Depois de mostrar a primeira, o que você precisa trocar?' : 'Em qual linha mora o conteúdo da caixinha?'], porque: 'Mudou o conteúdo da caixinha, mudou o que aparece.' }; },
  7: (r, f) => { const x = caixa(r); let y; do { y = caixa(r); } while (y.k === x.k); const cs = f ? [x, y] : [x]; return { t: 'codigo', plano: true, titulo: 'Sozinha, do zero', enunciado: `Guarde ${cs.map(c => `**${c.a}** na caixinha **${c.k}**`).join(' e ')}. Depois mostre ${f ? 'as duas, uma embaixo da outra' : 'a caixinha'}.`, inicio: '', linhas: 4, confere: quer(cs.map(c => c.a), c => cs.every(z => guarda(c, z.k) && mostra(c, z.k)) || 'Apareceu certo! Agora use as caixinhas para guardar e mostrar.'), solucao: [...cs.map(c => `${c.k} = "${c.a}"`), ...cs.map(c => `print(${c.k})`)].join('\n'), modelo: [...cs.map(c => `Guardar ${c.a} em ${c.k}`), `Mostrar ${cs.map(c => c.k).join(' e ')}`], dicas: ['O que precisa existir antes de você mostrar?'], porque: 'Primeiro guarda, depois mostra pelo nome, sem aspas.' }; },
};
// ---------- juntar ----------
const J = (f, k) => `print("${f}", ${k})`;
const JUNTAR = {
  1: r => { const { k, a, f } = caixa(r); return { t: 'escolha', titulo: 'O que vai aparecer?', fala: 'Leia com calma e adivinhe.', codigo: `${k} = "${a}"\n${J(f, k)}`, opcoes: [`${f} ${k}`, `${f} ${a}`, f], certo: 1, porque: `A frase aparece como está, e ${k} é trocada pelo que há dentro.`, dicas: [`A palavra ${k} está com aspas no print?`, 'Troque o nome pelo conteúdo.'] }; },
  2: r => { const { k, a, b, f } = caixa(r), ops = varios(r, [a, b, k], 3); return { t: 'acompanhar', cod: true, titulo: 'Siga a caixinha', fala: 'Olhe a linha marcada e me conte o que acontece.', linhas: [`${k} = "${a}"`, J(f, k), `${k} = "${b}"`, J(f, k)], passos: [{ linha: 0, pergunta: k + ' guarda', ops, certo: a }, { linha: 1, pergunta: 'Aparece', ops: ops.map(o => `${f} ${o}`), certo: `${f} ${a}` }, { linha: 2, pergunta: k + ' guarda', ops, certo: b }, { linha: 3, pergunta: 'Aparece', ops: ops.map(o => `${f} ${o}`), certo: `${f} ${b}` }], porque: 'As duas linhas de print são iguais, mas a caixinha mudou no meio.', dicas: ['O que está guardado neste momento?', 'Vale sempre a última coisa guardada.'] }; },
  3: r => { const { k, a, b, f } = caixa(r); return { t: 'ordem', mono: true, titulo: 'Linhas embaralhadas', fala: `Quero ver “${f} ${a}” e depois “${f} ${b}”.`, itens: [`${k} = "${a}"`, J(f, k), `${k} = "${b}"`, J(f, k)], porque: 'Cada print mostra o que está guardado naquela hora.', dicas: ['O que precisa estar guardado no primeiro print?', `Comece com ${k} = "${a}".`] }; },
  4: r => { const { k, a, f } = caixa(r), [ruim, dica] = um(r, [[`print("${f}" ${k})`, 'O que separa a frase da caixinha?'], [`print("${f}", "${k}")`, `Rode e olhe o fim da frase. Por que apareceu ${k}?`], [`print(${f}, ${k})`, 'Onde começa e onde termina a frase?'], [`print("${f}, ${k}")`, 'A caixinha está dentro ou fora das aspas?']]);
    return { t: 'codigo', titulo: 'Conserte o bug', enunciado: `Era para aparecer **${f} ${a}**, com a caixinha. Conserte.`, inicio: `${k} = "${a}"\n${ruim}`, confere: quer([`${f} ${a}`], c => mostra(c, k) || `Apareceu certo! Agora use a caixinha ${k} no print.`), solucao: `${k} = "${a}"\n${J(f, k)}`, dicas: [dica], porque: 'Frase entre aspas, uma vírgula, e a caixinha sem aspas.' }; },
  5: r => { const { k, a, f } = caixa(r); return { t: 'completar', titulo: 'Junte as peças', fala: `Quero ver: ${f} ${a}.`, partes: [`${k} = "${a}"\nprint(`, null, null, null, ')'], pecas: [k, `"${f}"`, ',', `"${k}"`], certo: [`"${f}"`, ',', k], porque: 'Primeiro a frase, depois a vírgula, depois a caixinha sem aspas.', dicas: ['O que aparece primeiro na tela?', 'A vírgula fica entre as duas.'] }; },
  6: (r, n) => { const { k, a, f, g } = caixa(r), q = n ? [`${f} ${a}`, `${g} ${a}`] : [`${g} ${a}`]; return { t: 'codigo', titulo: 'Mude o código', enunciado: `Hoje aparece “${f} ${a}”. Mude para aparecer ${lista(q)}. Continue usando a caixinha.`, inicio: `${k} = "${a}"\n${J(f, k)}`, linhas: 4, confere: quer(q, c => mostra(c, k) || `Apareceu certo! Mas use a caixinha ${k} no print.`), solucao: `${k} = "${a}"\n${(n ? [f, g] : [g]).map(x => J(x, k)).join('\n')}`, dicas: [n ? 'O que é igual e o que é diferente na linha nova?' : 'O que muda: a frase ou a caixinha?'], porque: 'Dá para mudar a frase sem mexer no que está guardado.' }; },
  7: (r, n) => { const { k, a, f, g } = caixa(r), fs = n ? [f, g] : [f]; return { t: 'codigo', plano: true, titulo: 'Sozinha, do zero', enunciado: `Faça aparecer ${lista(fs.map(x => `${x} ${a}`))}. A palavra **${a}** precisa morar na caixinha **${k}**.`, inicio: '', linhas: 4, confere: quer(fs.map(x => `${x} ${a}`), c => (guarda(c, k) && mostra(c, k)) || `Apareceu certo! Agora guarde ${a} na caixinha ${k} e use no print.`), solucao: `${k} = "${a}"\n${fs.map(x => J(x, k)).join('\n')}`, modelo: [`Guardar ${a} em ${k}`, ...fs.map(x => `Mostrar “${x}” junto com ${k}`)], dicas: ['Que parte da frase está guardada, e que parte você escreve?'], porque: 'Primeiro guarda, depois junta frase e caixinha com uma vírgula.' }; },
};
// ---------- misto: ela escolhe o que usar ----------
const FERRAMENTAS = ['Só print com uma frase', 'Uma caixinha', 'Não dá para fazer em Python'];
const misto = r => { const x = caixa(r); return r() < .35 ? { q: um(r, FRASES), uma: true } : { x, q: [`${x.f} ${x.a}`, `${x.g} ${x.a}`] }; };
const MISTO = d => (r, n) => {
  const s = misto(r);
  if (d < 7) return { t: 'escolha', titulo: 'O que você usaria?', fala: s.uma ? `Preciso mostrar “${s.q}” uma vez só. Qual é o jeito mais simples?` : `A palavra “${s.x.a}” aparece em várias frases, e amanhã ela muda. O que ajuda mais?`, opcoes: FERRAMENTAS, certo: s.uma ? 0 : 1, porque: s.uma ? 'É uma frase só, que não se repete. Um print resolve.' : 'Com uma caixinha, você muda em um lugar só.', dicas: ['Algo se repete ou vai mudar?', 'Escolha o caminho com menos trabalho amanhã.'] };
  if (s.uma) { const q = [s.q, um(r, FRASES.filter(f => f !== s.q))]; return { t: 'codigo', plano: true, titulo: 'Você escolhe o jeito', enunciado: `Um aviso rápido: ${lista(q)}. Use o que achar melhor.`, inicio: '', linhas: 4, confere: quer(q), solucao: q.map(P).join('\n'), modelo: q.map(f => `Mostrar ${f}`), dicas: ['Alguma coisa se repete nas duas linhas?'], porque: 'Nada se repete, então dois prints bastam.' }; }
  const { k, a, f, g } = s.x; return { t: 'codigo', plano: true, titulo: 'Você escolhe o jeito', enunciado: `Quero ver ${lista(s.q)}. Amanhã a palavra **${a}** vai mudar, e eu quero trocar em um lugar só.`, inicio: '', linhas: 5, confere: quer(s.q, c => (c.match(new RegExp(a, 'g')) || []).length === 1 || `Apareceu certo! Mas “${a}” está escrito mais de uma vez. Como deixar em um lugar só?`), solucao: `${k} = "${a}"\n${J(f, k)}\n${J(g, k)}`, modelo: [`Guardar ${a} em uma caixinha`, 'Mostrar a primeira frase com ela', 'Mostrar a segunda frase com ela'], dicas: ['O que serve para guardar algo e usar mais de uma vez?'], porque: 'O que se repete e muda mora em uma caixinha.' };
};
const GERA = { setas: SETAS, rotina: ROTINA, print: PRINT, caixinha: CAIXINHA, juntar: JUNTAR, misto: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(d => [d, MISTO(d)])) };
const ELOGIO = ['Isso mesmo!', 'Muito bem!', 'Você pegou o jeito!', 'Certinho!', 'Que orgulho!'];
export function problema(as, d, folga, semente) {
  const e = GERA[as][d](sorte(semente * 7919 + d * 101), folga);
  return { ...e, assunto: as, degrau: d, acerto: ELOGIO[semente % 5] + (e.porque ? ' ' + e.porque : '') };
}
// Exemplo parecido: mesma ideia, outras palavras. Nunca é a resposta do problema dela.
export function parecido(as, e) {
  for (let s = 1; s < 60; s++) { const p = problema(as === 'misto' ? 'juntar' : as, 7, 0, 9000 + s); if (p.solucao && !p.solucao.split('\n').some(l => (e.solucao || '').includes(l))) return p; }
  return null;
}

// ---------- entender, palpitar e fechar ----------
const COMENTADO = {
  setas: [['Direita', 'Eu ando uma casa para a direita.'], ['Direita', 'Mais uma. Cada ordem vale uma casa.'], ['Baixo', 'Agora desço uma casa e paro. Acabaram as ordens.']],
  rotina: [['Abrir a caixa', 'Agora dá para pôr coisas dentro.'], ['Guardar o livro', 'O livro entra, porque a caixa está aberta.'], ['Fechar a caixa', 'Só no fim. Se fechasse antes, o livro ficava de fora.']],
  bug: [['Pegar o copo', 'Certo: vou precisar dele.'], ['Beber o suco', 'Aqui está o bug! O copo ainda está vazio.'], ['Pôr o suco no copo', 'Este passo devia vir antes de beber. É só trocar os dois.']],
  print: [['print("Oi")', '`print` é a ordem “mostre”. O que está entre as aspas aparece.'], ['print("Tudo bem?")', 'Outra ordem, outra linha na tela, logo abaixo.']],
  caixinha: [['doce = "pudim"', 'Crio a caixinha doce e guardo a palavra pudim nela.'], ['print(doce)', 'Sem aspas: abro a caixinha e mostro pudim.'], ['doce = "bolo"', 'Troco o que está dentro. O pudim sai, o bolo entra.'], ['print(doce)', 'A mesma ordem de antes, mas agora aparece bolo.']],
  juntar: [['nome = "Rita"', 'Guardo Rita na caixinha nome.'], ['print("Oi,", nome)', 'Mostro a frase Oi, e depois abro a caixinha. A vírgula de fora separa as duas.']],
  misto: [['nome = "Rita"', 'O nome se repete e pode mudar, então mora em uma caixinha.'], ['print("Oi,", nome)', 'Uso a caixinha aqui.'], ['print("Já volto")', 'Esta frase aparece uma vez só. Não precisa de caixinha.']],
};
const FECHO = {
  setas: { fala: 'Explique com as suas palavras: como você me leva até a maçã?', pontos: ['Eu dou uma ordem de cada vez', 'Cada ordem anda uma casa', 'A mascote só faz o que eu mando'], modelo: 'Eu olho onde a mascote está e dou uma ordem por vez. Cada ordem anda uma casa, e ela não completa o que eu esqueço.' },
  rotina: { fala: 'Explique com as suas palavras: o que é um bug e como se acha um?', pontos: ['Bug é um passo errado, sobrando ou faltando', 'Eu sigo passo por passo até achar', 'Mudo uma coisa e testo de novo'], modelo: 'Bug é um passo errado. Eu sigo um por um até ver onde deu errado, mudo só aquilo e testo de novo.' },
  ordem: { fala: 'Explique com as suas palavras: por que a ordem dos passos importa?', pontos: ['O computador segue de cima para baixo', 'Um passo pode depender do anterior', 'Trocar a ordem muda o resultado'], modelo: 'O computador faz um passo por vez, de cima para baixo. Se um passo precisa do outro, trocar a ordem estraga o resultado.' },
  print: { codigo: 'print("Bom dia")\nprint("Vamos lá")', pontos: ['Cada `print` mostra uma frase', 'As aspas marcam a frase e não aparecem', 'As linhas rodam de cima para baixo'], modelo: 'Ele mostra Bom dia e, na linha de baixo, Vamos lá. As aspas não aparecem.' },
  caixinha: { codigo: 'cor = "azul"\ncor = "rosa"\nprint(cor)', pontos: ['A caixinha cor guarda uma palavra', 'Rosa entrou no lugar de azul', 'O `print` sem aspas mostra o que há dentro'], modelo: 'Ele guarda azul na caixinha cor, depois troca por rosa, e mostra rosa.' },
  juntar: { codigo: 'amiga = "Eva"\nprint("Oi,", amiga)', pontos: ['Eva fica guardada na caixinha amiga', 'A frase entre aspas aparece igual', 'A vírgula junta a frase com a caixinha'], modelo: 'Ele guarda Eva na caixinha amiga e mostra Oi, Eva, juntando a frase com o que está guardado.' },
};
FECHO.misto = FECHO.juntar;
export const entender = (as, fase) => ({ t: 'conversa', assunto: as, titulo: 'Linha por linha', fala: 'Olhe um exemplo pronto. Eu conto o que cada linha faz.', comentado: COMENTADO[as === 'rotina' && fase !== 2 ? 'bug' : as], outro: { setas: 'É como dar o caminho a quem está de olhos fechados: um passo por vez.', rotina: 'É como uma receita: se o forno vem depois de comer, algo está errado.', print: 'É como um alto-falante: ele repete o que você põe entre as aspas.', caixinha: 'É como um pote com etiqueta. Você troca o que há dentro, e a etiqueta continua igual.', juntar: 'É como um convite com um espaço em branco: a frase é a mesma, e o nome entra no espaço.', misto: 'Pergunte sempre: isto se repete ou vai mudar? Se sim, caixinha.' }[as] });
export const fechar = (as, fase) => ({ t: 'explicar', assunto: as, titulo: 'Com suas palavras', fala: 'Conte para mim o que este código faz, do seu jeito.', ...FECHO[as === 'rotina' && fase === 2 ? 'ordem' : as] });
export const palpitar = (as, folga, semente) => { const p = problema(as, 1, folga, semente); return { ...p, palpite: true, titulo: 'Dê um palpite', fala: (p.tab || p.codigo ? 'Sem medo de errar: ' : 'Sem medo de errar. ') + (p.tab ? 'onde eu vou parar?' : p.codigo ? 'o que vai aparecer?' : p.fala) }; };

// ---------- programinhas: um por bloco de fases, em partes pequenas ----------
const vale = (c, k) => (c.match(new RegExp('^\\s*' + k + '\\s*=\\s*(["\'])(.+?)\\1', 'm')) || [])[2];
const sem = (c, k) => !vale(c, k) && `Falta guardar algo na caixinha ${k}, entre aspas.`;
const segredo = c => /^\s*(senha|chave|pin|token)\w*\s*=/im.test(c) && 'Cuidado: senha e chave nunca ficam escritas no código. Tire essa linha.';
const recado = (r, c) => segredo(c) || sem(c, 'cliente') || sem(c, 'servico') || sem(c, 'dia') || (['cliente', 'servico', 'dia'].every(k => mostra(c, k)) && linhas(r.saida).filter(Boolean).length >= 3) || 'Use as três caixinhas nos seus prints e mostre pelo menos três linhas.';
export const PROGRAMINHAS = [{ id: 'cliente', depois: 7, nome: 'Recado para cliente', diz: 'Um recado pronto: você só troca o nome, o serviço e o dia.', chaves: ['c.0', 'c.1', 'c.2', 'c.3', 'c.4', 'c.5'], refazer: 'c.r' }];
// Programas das fases que também voltam um mês depois.
export const ANTIGOS = [{ id: 'cartao', depois: 6, nome: 'Meu cartão', refazer: 'c.a' }, { id: 'recado', depois: 7, nome: 'Meu recado', refazer: 'c.b' }];
const SOL = 'cliente = "Lia"\nservico = "logo nova"\ndia = "sexta"\nprint("Oi,", cliente)\nprint("Sobre o seu pedido:", servico)\nprint("Fica pronto na", dia)';
export const EXTRA = {
  'c.0': { t: 'ordem', titulo: 'Primeiro, o plano', fala: 'Vamos fazer um recado pronto para cliente. Que passos vêm primeiro?', itens: ['Guardar nome, serviço e dia', 'Cumprimentar pelo nome', 'Dizer qual é o serviço', 'Dizer o dia da entrega'], porque: 'Primeiro guarda o que muda, depois monta as frases na ordem da conversa.', acerto: 'Plano pronto! Agora uma parte de cada vez.', dicas: ['O que precisa existir antes das frases?', 'Uma conversa começa com o cumprimento.'] },
  'c.1': { t: 'codigo', titulo: 'Parte 1: guardar', enunciado: 'Guarde um nome na caixinha **cliente**, um serviço em **servico** (sem ç) e um dia em **dia**.', inicio: 'cliente = ""\n', linhas: 4, confere: (r, c) => segredo(c) || sem(c, 'cliente') || sem(c, 'servico') || sem(c, 'dia') || true, solucao: SOL.split('\n').slice(0, 3).join('\n'), acerto: 'As três caixinhas estão cheias!', dicas: ['Quantas coisas mudam de um cliente para outro?'], assunto: 'caixinha' },
  'c.2': { t: 'codigo', continua: true, titulo: 'Parte 2: o oi', enunciado: 'Embaixo, cumprimente usando a caixinha **cliente**.', inicio: '', linhas: 5, confere: (r, c) => sem(c, 'cliente') || (mostra(c, 'cliente') && r.saida.includes(vale(c, 'cliente'))) || 'Use a caixinha cliente dentro de um print, sem aspas.', solucao: SOL.split('\n').slice(0, 4).join('\n'), acerto: 'Que recado educado!', dicas: ['Que parte é frase e que parte é caixinha?'], assunto: 'juntar' },
  'c.3': { t: 'codigo', continua: true, titulo: 'Parte 3: o resto', enunciado: 'Agora diga o **servico** e o **dia**, um em cada linha.', inicio: '', programa: 'Recado para cliente', linhas: 6, confere: recado, solucao: SOL, acerto: 'Seu programinha funciona! Guardei em Programas.', dicas: ['Você já fez uma linha assim para o cliente. O que muda agora?'], assunto: 'juntar' },
  'c.4': { t: 'codigo', continua: true, titulo: 'Parte 4: outro cliente', enunciado: 'Chegou outro cliente! Troque só o conteúdo das caixinhas e rode de novo.', inicio: '', programa: 'Recado para cliente', linhas: 6, confere: (r, c, antes) => c.trim() === (antes || '').trim() ? 'Ainda é o mesmo recado. Troque o nome, o serviço ou o dia.' : recado(r, c), solucao: SOL.replace('Lia', 'Nina').replace('sexta', 'terça'), acerto: 'É para isso que servem as caixinhas!', dicas: ['Você precisa mexer nos prints?'], assunto: 'caixinha' },
  'c.5': { t: 'escolha', titulo: 'Um hábito de segurança', fala: 'Qual destas linhas nunca deve ficar no seu código?', opcoes: ['cliente = "Lia"', 'senha = "gato123"', 'dia = "sexta"'], certo: 1, porque: 'Quem abre o código lê a senha. Senha nunca mora nele.', acerto: 'Isso! Senha nunca mora no código. E quando seu programa fizer perguntas, vamos conferir o que a pessoa digitou antes de usar.', dicas: ['O que você não contaria a um estranho?', 'Imagine alguém lendo o seu código.'] },
  'c.r': { t: 'codigo', plano: true, prova: true, titulo: 'Refaça sem consultar', enunciado: 'Um recado para cliente, com as caixinhas **cliente**, **servico** e **dia**, em três linhas na tela.', inicio: '', programa: 'Recado refeito', linhas: 6, confere: recado, solucao: SOL, modelo: ['Guardar cliente, serviço e dia', 'Cumprimentar', 'Dizer o serviço', 'Dizer o dia'], acerto: 'Você refez tudo de cabeça!', porque: 'Primeiro guarda, depois junta cada frase com a sua caixinha.', dicas: ['O que muda de um cliente para outro?'], assunto: 'juntar' },
};
EXTRA['c.a'] = { ...EXTRA['c.r'], enunciado: 'Seu cartão: guarde **nome** e **cidade** em caixinhas e se apresente usando as duas.', programa: 'Cartão refeito', confere: (r, c) => segredo(c) || sem(c, 'nome') || sem(c, 'cidade') || (mostra(c, 'nome') && mostra(c, 'cidade')) || 'Use as duas caixinhas dentro dos prints.', solucao: 'nome = "Ana"\ncidade = "Recife"\nprint("Oi, eu sou", nome)\nprint("Eu moro em", cidade)', modelo: ['Guardar nome e cidade', 'Dizer o nome', 'Dizer a cidade'] };
EXTRA['c.b'] = { ...EXTRA['c.r'], enunciado: 'Um recado para uma amiga: guarde o nome na caixinha **amiga** e mostre três linhas.', programa: 'Recado da amiga', confere: (r, c) => segredo(c) || sem(c, 'amiga') || !mostra(c, 'amiga') && 'Use a caixinha amiga em um print.' || linhas(r.saida).filter(Boolean).length >= 3 || 'Faltam linhas: mostre pelo menos três.', solucao: 'amiga = "Lia"\nprint("Oi,", amiga)\nprint("Vamos ao cinema?")\nprint("Beijos!")', modelo: ['Guardar o nome da amiga', 'Cumprimentar', 'Escrever o recado', 'Se despedir'] };
for (const k in EXTRA) EXTRA[k].chave = k;
