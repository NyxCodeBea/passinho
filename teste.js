const $ = id => document.getElementById(id);
const t0 = performance.now();
let w, seq = 0, vivo = false, carga = 0, versao = '';
const espera = new Map(), linhas = [];
const seg = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';

function abrir() {
  return new Promise((ok, erro) => {
    const limite = setTimeout(() => erro(new Error('demorou mais de 90 s')), 90000);
    w = new Worker('python-worker.js', { type: 'module' });
    w.onerror = e => { clearTimeout(limite); erro(new Error(e.message || 'o navegador fechou o Python')); };
    w.onmessage = ({ data }) => {
      if (data.pronto) { clearTimeout(limite); vivo = true; versao = data.versao; return ok(); }
      if (data.falhou) { clearTimeout(limite); return erro(new Error(data.falhou)); }
      espera.get(data.id)?.(data); espera.delete(data.id);
    };
  });
}
function rodar(codigo, respostas = [], prazo = 15000) {
  return new Promise(ok => {
    const id = ++seq;
    const t = setTimeout(async () => { espera.delete(id); w.terminate(); vivo = false; try { await abrir(); } catch {} ok({ tipo: 'prazo', saida: '', detalhe: 'passou do tempo', ms: prazo }); }, prazo);
    espera.set(id, r => { clearTimeout(t); ok(r); });
    w.postMessage({ id, codigo, respostas });
  });
}
function mostra(nome, ok, info) {
  linhas.push(`${ok ? 'OK' : 'FALHOU'} | ${nome} | ${info}`);
  const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
  a.textContent = nome; b.textContent = ok ? info : 'Falhou'; b.className = 'st ' + (ok ? 'ok' : 'bad');
  li.append(a, b); $('lista').append(li);
}
const TESTES = [
  ['Falar', 'print("Oi")', [], r => r.tipo === 'ok' && r.saida === 'Oi\n'],
  ['Fazer conta', 'total = 0\nfor n in range(1000):\n    total = total + n\nprint(total)', [], r => r.saida === '499500\n'],
  ['Perguntar', 'x = input("? ")', [], r => r.tipo === 'pergunta'],
  ['Ouvir a resposta', 'x = int(input("? "))\nprint(x + 1)', ['4'], r => r.saida.endsWith('5\n')],
  ['Achar um erro', 'a = 1\nprint(b)', [], r => r.tipo === 'erro' && r.linha === 2],
  ['Parar código sem fim', 'while True:\n    pass', [], r => r.tipo === 'parou'],
  ['Continuar depois', 'print("tudo bem")', [], r => r.saida === 'tudo bem\n'],
];
function relatorio() {
  $('rel').value = ['Passinho, teste 1', new Date().toLocaleString('pt-BR'), 'Python ' + versao + ' | tela inicial: ' + (matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'sim' : 'não'), ...linhas, navigator.userAgent].join('\n');
  $('rel').hidden = false; $('copiar').disabled = false;
}
(async () => {
  try {
    await abrir(); carga = performance.now() - t0;
    mostra('Abrir o Python', true, seg(carga));
    let bons = 0;
    for (const [nome, cod, resp, certo] of TESTES) { const r = await rodar(cod, resp); const ok = !!certo(r); bons += ok; mostra(nome, ok, ok ? seg(r.ms) : `${r.tipo} ${r.detalhe}`); }
    $('fim').textContent = bons === TESTES.length ? 'Tudo funcionou!' : 'Algo falhou. Copie o resultado e me mande.';
    $('rodar').disabled = !vivo;
  } catch (e) { mostra('Abrir o Python', false, e.message); $('fim').textContent = 'O Python não abriu. Copie o resultado e me mande.'; }
  relatorio();
})();

let respostas = [];
async function tentar() {
  $('rodar').disabled = $('responder').disabled = true;
  const r = await rodar($('codigo').value, respostas);
  $('rodar').disabled = $('responder').disabled = false;
  const s = $('saida'); $('perg').hidden = r.tipo !== 'pergunta';
  if (r.tipo === 'pergunta') { $('pergTxt').textContent = r.detalhe || 'O programa quer uma resposta:'; $('resp').value = ''; s.textContent = r.saida; s.hidden = !r.saida; s.className = ''; $('resp').focus(); return; }
  s.hidden = false; s.className = r.tipo === 'ok' ? '' : 'bad';
  s.textContent = r.saida + (r.tipo === 'ok' ? (r.saida ? '' : 'Rodou, mas não mostrou nada.') : r.tipo === 'erro' ? `Opa, na linha ${r.linha}:\n${r.detalhe}` : 'O código não parava, então eu parei.');
}
$('rodar').onclick = () => { respostas = []; tentar(); };
$('responder').onclick = () => { respostas.push($('resp').value); tentar(); };
$('resp').onkeydown = e => { if (e.key === 'Enter') $('responder').click(); };
$('copiar').onclick = async () => { try { await navigator.clipboard.writeText($('rel').value); $('copiar').textContent = 'Copiado!'; } catch { $('rel').select(); $('copiar').textContent = 'Selecione o texto e copie'; } };
