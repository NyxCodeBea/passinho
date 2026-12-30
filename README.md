# Passinho

App pessoal para aprender lógica e Python do zero, um passo por dia, em uma trilha de fases.

- `js/fases.js`: o conteúdo das fases. Para criar uma fase nova, acrescente em `FASES`.
- `js/jogo.js`: o joguinho da maçã (100 níveis em 10 mundos, mais os níveis surpresa; 10 novos por dia). Cada mundo abre com a fase da trilha que ensina o assunto e só depois de terminar o mundo anterior: regra da dona do app, o jogo nunca adianta matéria.
- `js/app.js`: telas. `js/estado.js`: progresso.
- `js/nuvem.js`: login e sincronização (Supabase, tabela `passinho_progress`, protegida por conta).
- Sem login o app não mostra nada. Sair da conta sincroniza e depois apaga os dados do aparelho. Ao entrar de novo, tudo volta.
- `js/professora.js`: explicações com o Gemini. A chave nunca fica neste repositório.
- `js/cofre.js`: criptografa a chave do Gemini com um segredo que nasce da senha da conta. Na nuvem só há o texto criptografado.
- `js/python.js` e `js/python-worker.js`: rodam o Python no navegador com o [Pyodide](https://pyodide.org) (MPL-2.0), guardado em `vendor/`.
- `sw.js`: funcionamento sem internet. Só mexe em caches que começam com `passinho-`.

Ao publicar uma mudança, suba `VERSAO` em `js/app.js` e em `sw.js`.

Fontes: Baloo 2, Nunito e JetBrains Mono (SIL Open Font License).

## Método de estudo (desde a 1.5.0)

- `js/assuntos.js`: problemas sorteados de cada assunto, em 7 degraus (prever, acompanhar, ordenar, consertar, completar, mudar, do zero), exemplos comentados, fechos e programinhas. Assunto novo entra em `ASSUNTOS`, `DA_FASE`, `GERA`, `COMENTADO` e `FECHO`.
- `js/metodo.js`: as regras. Aprendido = sozinha em 3 dias diferentes. Revisões em 1, 3, 7, 16 e 35 dias, no máximo 8 por sessão. Erro volta amanhã, um degrau abaixo, com outro problema.
- A IA nunca recebe a resposta certa antes da aluna, e o app barra a explicação que escrever a solução.
