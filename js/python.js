// Conversa com o Python, que roda em um trabalhador separado para a tela nunca travar.
let w = null, abrindo = null, seq = 0; const espera = new Map();
export function abrir() {
  return abrindo ||= new Promise((ok, erro) => {
    const falhar = m => { clearTimeout(t); try { w.terminate(); } catch {} w = null; abrindo = null; espera.forEach(f => f({ tipo: 'falha' })); espera.clear(); erro(new Error(m)); };
    const t = setTimeout(() => falhar('demorou'), 90000);
    w = new Worker(new URL('./python-worker.js', import.meta.url), { type: 'module' });
    w.onerror = () => falhar('fechou');
    w.onmessage = ({ data }) => {
      if (data.pronto) { clearTimeout(t); return ok(); }
      if (data.falhou) return falhar(data.falhou);
      espera.get(data.id)?.(data); espera.delete(data.id);
    };
  });
}
export async function rodar(codigo, respostas = [], jogo = false) {
  try { await abrir(); } catch { return { tipo: 'falha', saida: '', detalhe: '', linha: 0 }; }
  return new Promise(ok => {
    const id = ++seq;
    const t = setTimeout(() => { espera.delete(id); try { w.terminate(); } catch {} w = null; abrindo = null; abrir().catch(() => {}); ok({ tipo: 'parou', saida: '', detalhe: '', linha: 0 }); }, 12000);
    espera.set(id, r => { clearTimeout(t); ok(r); });
    w.postMessage({ id, codigo, respostas, jogo });
  });
}
// Troca as aspas curvas do teclado do iPhone pelas que o Python entende.
export const arrumar = s => s.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ').replace(/[–—]/g, '-');
export function traduzir(r) {
  const d = r.detalhe || '', l = r.linha ? `Linha ${r.linha}: ` : '';
  if (r.tipo === 'falha') return 'O Python não abriu. Confira a internet e toque em Rodar de novo.';
  if (r.tipo === 'parou') return 'Seu código não parava nunca, então eu parei. Procure o que se repete sem fim.';
  let m;
  if (r.jogo && (m = d.match(/NameError: name '(.+?)' is not defined/)) && /^(dir|esq|cim|bai|sob|sub|des)/i.test(m[1])) return `${l}não conheço \`${m[1]}\`. Os comandos são \`direita\`, \`esquerda\`, \`cima\` e \`baixo\`, em minúsculas.`;
  if (/not callable/.test(d)) return `${l}esse nome virou caixinha e deixou de ser comando. Dê outro nome para a caixinha.`;
  if (/casas precisa/.test(d)) return `${l}dentro dos parênteses vai um número inteiro, sem aspas.`;
  if ((m = d.match(/NameError: name '(.+?)' is not defined/))) { const n = m[1]; return n.toLowerCase() === 'print' ? `${l}escreva \`print\` tudo em minúsculas.` : `${l}não conheço \`${n}\`. Se é uma frase, ponha aspas. Se é uma caixinha, confira o nome.`; }
  if (/unterminated string|EOL while/.test(d)) return `${l}faltou fechar as aspas.`;
  if (/was never closed/.test(d)) return `${l}abriu um parêntese e não fechou.`;
  if (/unmatched/.test(d)) return `${l}há um parêntese sobrando.`;
  if (/Missing parentheses/.test(d)) return `${l}o \`print\` precisa de parênteses.`;
  if (/forgot a comma/.test(d)) return `${l}acho que falta uma vírgula ou uma aspa.`;
  if (/IndentationError|unexpected indent/.test(d)) return `${l}há um espaço sobrando no começo.`;
  if (/ValueError.*int\(\)/.test(d)) return `${l}isso não é um número inteiro.`;
  if (/TypeError/.test(d)) return `${l}misturei texto com número e não deu certo.`;
  if (/ZeroDivision/.test(d)) return `${l}não dá para dividir por zero.`;
  if (/SyntaxError/.test(d)) return `${l}não entendi esta linha. Confira as aspas, os parênteses e as letras.`;
  return `${l}algo deu errado aqui. Confira letra por letra.`;
}
