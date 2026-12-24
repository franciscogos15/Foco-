# Antes de mexer no FOCO

Este repositório é o app de verdade: o que está no `main` aparece no iPhone do Francisco em minutos.

1. **A fonte é o `index.html` daqui.** Dê `git pull` e edite essa versão. Não existe build: HTML, CSS e JS ficam no mesmo arquivo, sem minificar, em blocos marcados com `═════════`.
2. **Nunca publique uma cópia guardada em outro lugar.** Foi assim que a v6 de 10/12 (commit `4244f5b`) sumiu no dia 11/12.
3. **Os dados moram só no iPhone dele.** Não mude o nome nem o formato destas chaves:
   `foco.v1`, `foco.extra.v1`, `foco.meta2027.v1`, `foco.handgrip.v1`, `foco.dieta.v1`, `foco.corpo.v1`, `foco.quote.v1`, `foco.cfg.v1`, `foco.rest.v1`, `foco.ui.v1`, `foco_actbg` e o IndexedDB `foco`/`photos`. O endereço é dividido com outros apps dele, então nada de `localStorage.clear()`.
4. **Teste antes de publicar.** `?d=AAAA-MM-DD` simula a data e `?tab=` abre uma aba: `hoje`, `semana`, `semana.grade`, `treino`, `meta`, `dieta`, `evolucao.geral`, `evolucao.cargas`, `evolucao.corpo`, `evolucao.barra`, `evolucao.fotos`.
   Trocas: a lista de um treino aberto vem de `exsDe(W)`, nunca direto de `PLAN[W].ex`; a de um treino salvo vem de `exsSess(s)`. Alternativa nova entra em `ALT` e `TROCAS`, com duas fotos em `ex/`.
5. **`sw.js` faz o app abrir sem internet.** A página vem sempre da rede quando tem sinal. Se trocar uma foto mantendo o mesmo nome, suba o nome do cache (`foco-v1` para `foco-v2`).
6. `leituras/` é outro app. `plan.json` e `widgets/` alimentam o widget do Scriptable. Só mexa se ele pedir.
   O `plan.json` e a reserva dentro de `widgets/FOCO.js` repetem as grades do `index.html` (`WEEK_AFTER`, `WEEK_NOW`, datas da viagem): mudou a grade, mude nos três. O widget "Foco e Estudos", do app do Claude, também tem uma cópia.
   No Scriptable, `module.exports` já existe como objeto vazio; não use isso pra saber onde o código está rodando.
7. No fim, suba o `VERSAO` no `index.html` e anote a mudança no topo do `CHANGES.md`.
