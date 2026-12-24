// Roda Python fora da tela principal, para o app nunca travar.
import { loadPyodide } from '../vendor/pyodide/pyodide.mjs';

const BASE = new URL('../vendor/pyodide/', import.meta.url).href;
const SETUP = `
import sys, io, ast, builtins, traceback
class _Parou(BaseException): pass
class _Pergunta(BaseException): pass
def _rodar(codigo, respostas, limite, jogo=False):
    passos_dados = []
    def comando(k):
        def anda(casas=1):
            if isinstance(casas, bool) or not isinstance(casas, int): raise TypeError('casas precisa ser numero inteiro')
            linha_ = sys._getframe(1).f_lineno
            for _ in range(max(0, min(casas, 30))): passos_dados.append([k, linha_])
            if len(passos_dados) > 80: raise _Parou()
        return anda
    saida = io.StringIO(); fila = list(respostas); passos = 0
    def espia(frame, evento, arg):
        nonlocal passos
        if frame.f_code.co_filename != 'aluna': return None
        passos += 1
        if passos > limite: raise _Parou()
        return espia
    def perguntar(texto=''):
        if not fila: raise _Pergunta(str(texto))
        r = fila.pop(0); saida.write(f'{texto}{r}\\n'); return r
    antes = sys.stdout, builtins.input
    sys.stdout, builtins.input = saida, perguntar
    tipo, detalhe, linha = 'ok', '', 0
    try:
        prog = compile(codigo, 'aluna', 'exec')
        sys.settrace(espia)
        try: exec(prog, {'__name__': '__main__', **({'direita': comando('D'), 'esquerda': comando('E'), 'cima': comando('C'), 'baixo': comando('B')} if jogo else {})})
        finally: sys.settrace(None)
    except _Parou: tipo = 'parou'
    except _Pergunta as e: tipo, detalhe = 'pergunta', str(e)
    except SyntaxError as e: tipo, detalhe, linha = 'erro', f'{type(e).__name__}: {e.msg}', e.lineno or 0
    except BaseException as e:
        tipo, detalhe = 'erro', f'{type(e).__name__}: {e}'
        for q in traceback.extract_tb(e.__traceback__):
            if q.filename == 'aluna': linha = q.lineno
    finally: sys.stdout, builtins.input = antes
    return [tipo, saida.getvalue()[:20000], detalhe, linha, passos_dados]
`;
let rodar;
const pronto = (async () => {
  const py = await loadPyodide({ indexURL: BASE });
  py.runPython(SETUP);
  rodar = py.globals.get('_rodar');
  // O código que a aluna escreve (ou cola de algum lugar) não alcança a internet nem o que está guardado no aparelho.
  for (const n of ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebTransport', 'EventSource', 'indexedDB', 'caches', 'BroadcastChannel', 'Worker', 'SharedWorker', 'importScripts', 'navigator'])
    for (let o = self; o; o = Object.getPrototypeOf(o)) if (Object.hasOwn(o, n)) { try { Object.defineProperty(o, n, { value: undefined, writable: false, configurable: false }); } catch {} }
  return py.runPython('sys.version.split()[0]');
})();
pronto.then(v => postMessage({ pronto: true, versao: v }), e => postMessage({ falhou: String(e) }));
onmessage = async ({ data }) => {
  await pronto;
  const t = performance.now();
  try {
    const r = rodar(data.codigo, data.respostas || [], data.limite || 200000, !!data.jogo);
    const [tipo, saida, detalhe, linha, passos] = r.toJs(); r.destroy();
    postMessage({ id: data.id, tipo, saida, detalhe, linha, passos, ms: performance.now() - t });
  } catch (e) { postMessage({ id: data.id, tipo: 'erro', saida: '', detalhe: String(e), linha: 0, ms: 0 }); }
};
