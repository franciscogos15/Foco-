> Vai mudar o app? Leia o `AGENTS.md` primeiro. A fonte é o `index.html` do `main`: puxe antes de editar.

# FOCO v7.1 (viagem com academia e widgets novos, 24/12/2026, feito pelo Claude)
Parte da v7.0. Chaves e formatos dos dados iguais.

**Novo**
- Modo viagem com três opções, em Hoje e em Ajustes: desligado, academia (segue o A, B, C e sai só o jiu, porque a Tetris fica em São Paulo) e corpo todo (o treino de 40 min, sem academia). Quem respondeu "Agora não" na 7.0 é perguntado mais uma vez.
- Aviso no Safari do iPhone quando não tem nenhum treino guardado: os dados estão no app da Tela de Início, que guarda tudo separado. Quem toca num widget cai no Safari.

**Widget do Scriptable (`widgets/`)**
- Visual da v7: barra da semana com a anilha do dia, faixa azul no jiu, sem caixa alta.
- Tela Bloqueada: retângulo, círculo e linha.
- Sem jiu durante a viagem. Depois de 08/02/2027 mostra a semana do semestre, como o app. Antes dizia "Descanso" todo dia.
- O código antigo não chegava a rodar: ele só entregava o widget quando `module.exports` não existia, e no Scriptable `module.exports` já nasce como objeto vazio.
- O botão "Copiar código" da página falhava no Safari, que só deixa copiar no instante do toque. Agora o código já fica carregado antes.
- `plan.json` vai até 30/06/2027. Os dias até 08/02 não mudaram.

# FOCO v7.0 (visual novo, modo foco e correções, 23/12/2026, feito pelo Claude)
Parte da v6.3. Nenhuma função saiu. Chaves e formatos dos dados iguais: dá pra voltar pra v6.3 sem perder nada.

**Novo**
- Modo foco: o "Começar" de Hoje abre o treino em tela cheia, uma série por vez, com botões grandes de carga e reps. "Lista", no canto, volta pra visão de sempre. No descanso, a contagem com uma lenda e a frase. Fechou o app no meio? Volta no mesmo ponto.
- Trocar exercício: botão "Trocar" na foto (modo foco), no descanso e na lista. "Fazer depois" passa o exercício pra trás do próximo; as alternativas trabalham o mesmo músculo (73, com foto e passo a passo); "Outro exercício" aceita qualquer nome. As séries já feitas ficam no exercício em que foram feitas e o que entrou tem histórico próprio. Vale só pro treino do dia.
- Panorama: a % no topo abre quanto já foi, o que falta, a hora prevista de acabar e os kg até ali. Tocar num exercício vai direto pra ele.
- Dynamic Island: em Ajustes dá pra mandar todo descanso pro timer do iPhone (atalho "FOCO Descanso", o mesmo do botão 🏝️ Ilha), com opção de voltar sozinho pro FOCO (x-callback-url com `webapp://`, depende do iPhone).
- Notion: "Mandar pro Notion" no fim do treino, no treino salvo e na Semana, pelo menu de compartilhar. O app continua sem escrever lá sozinho.
- Descanso automático ao marcar a série, som no fim e tela acesa durante o treino (dá pra desligar em Ajustes).
- Resumo ao salvar: volume, recordes, comparação com o último treino igual e o que subir na próxima.
- A semana virou uma barra: cada musculação é uma anilha e cada jiu, uma listra na faixa.
- Meta 2027 em anel com os 365 dias, mapa por mês e conquistas.
- Evolução ganhou volume por semana, recordes, constância e gráficos de peso, cintura, gordura e massa livre.
- Ajustes (engrenagem): backup completo, modo viagem, aba em que o app abre.
- Abre sem internet (`sw.js`).

**Organização**
- Cinco abas: Hoje, Treino, Meta 27, Dieta e Evolução. Semana e Grade ficam no topo de Hoje.
- A lista do treino abre um exercício por vez.

**Bugs corrigidos**
- Exercícios de ombro sem meta mostravam "meta: undefined no total".
- Mergulho assistido mandava subir os kg, que ali são ajuda. Agora evoluir é baixar a ajuda, e ela não entra no volume.
- Série salva sem carga gerava "Mantenha 0 kg".
- Lançar cargas de um dia passado bagunçava a ordem do "último treino", e a data podia ficar presa e salvar o treino de hoje no dia errado.
- O teclado fechava quando o descanso acabava ou aparecia um aviso.
- Dava pra marcar dias que ainda não chegaram em 2027.
- Depois de 08/02/2027 a musculação ficava sem "Fui / Não fui". A letra agora segue a rotação A, B, C.
- "Passar pra outro dia" (adiar) tinha sumido na v6.3.
- O backup deixava de fora peso, cintura, dieta, pump e adiamentos.
- Musculação marcada num sábado pela Meta virava Treino A; agora é Força.
- Treino que passava da meia-noite contava no dia seguinte; agora vale o dia em que começou.
- Um único treino salvo com defeito deixava Hoje, Treino e Evolução em branco. Agora o app ignora só a linha estragada.
- A vibração podia fazer a página pular pro fim da lista.
- Telas espremidas: check-in da Meta, botões de descanso e a aba do treino sem destaque com as lendas no fundo.

**Técnico**
- Tela redesenhada por diferença (não troca o HTML inteiro), eventos por `data-a`, índice por dia em memória.
- Chaves novas: `foco.cfg.v1` (ajustes), `foco.rest.v1` (descanso em andamento), `foco.ui.v1` (onde ele estava). `foco.antes7` é uma cópia dos dados feita na primeira abertura.
- Campos novos, todos opcionais: `drafts[W].troca` (`{vaga: [{id, n}]}`), `drafts[W].ordem`, `sessions[].troca` (`{quem entrou: vaga}`), `nomes` em `foco.extra.v1`, `ilha` e `ilhaVolta` em `foco.cfg.v1`. A v6.3 abre esses dados sem erro.
- Fotos das alternativas em `ex/x_*.jpg` (free-exercise-db, domínio público). As miniaturas ficam guardadas pra abrir sem sinal.
- Fonte Archivo (OFL) em `fonts/archivo-foco.woff2`.

# FOCO v5 (redesign) — notas
- Base: site publicado (commit e27c824f, 848722 B). App reescrito como HTML/CSS/JS standalone (sem bundler); dados/regras (PLAN, PHASES, DIET_CONTENT, AVAL, sugOf/sugForca...) copiados do v3 do Cobi (código-fonte em /workspace/foco-ferias3/template-new.html).
- Fonte: src/*.js + src/style.css → `python3 src/build.py` → /workspace/foco_site_v5/index.html
- Testes: tools/compat.js (compat foco.v1), tools/shots.js (screenshots), tools/dates.js (datas diferentes). Servidor: `cd /workspace/foco_site_v5 && python3 -m http.server 8765`.
- Debug: ?d=AAAA-MM-DD simula a data; ?tab=evolucao.fotos abre uma aba.
- Chave nova: foco.extra.v1 (marcação do pump). foco.v1/foco.dieta.v1/foco.corpo.v1 inalteradas.
- Fotos dos exercícios: free-exercise-db (Unlicense), mapeamento em exmap.json.

# FOCO v5.1 (ajuste Treino A — 03/12)
- Treino A: saem push press, finisher (contagem regressiva), pendurar na barra e o aquecimento inchworm + bear crawl.
- Aquecimento A: rotação externa (elástico/polia) + 1–2 séries leves do supino.
- Mobilidade de quadril vai para o Treino B. Barra (pendurar) fica só no Treino C (costas).
- Desenvolvimento vira na máquina, 4 séries, 17,5 kg, com destaque “ombro fechado”. Mesmo id (`desenv`) para o histórico.
- Paralela vira Mergulho assistido (mesmo id `paralela`, mesmos pesos). Fotos: Dips - Triceps Version.
- Entra Elevação lateral na polia (unilateral) 3×12–15 para deltoide lateral.
- Força inalterada. Chaves localStorage iguais.

# FOCO v5.2 (adiar treino + Grade — 04/12)
- Em Hoje e na Agenda da semana: botão separado por item, “Não fiz o Treino X hoje” e “Não fiz o jiu hoje”.
- Musculação A/B/C: marca o dia como adiado e empurra o treino (e os que faltam na semana) pro próximo dia disponível. Domingo de férias continua descanso. Se não couber na semana, vai pra segunda seguinte. Desfazer independente.
- Jiu: marca “faltou” (não muda de dia, não conta na meta 5). Desfazer independente.
- Se ontem ele treinou outra letra (ex.: A no lugar do C), hoje segue A→B→C.
- Nova sub-aba Grade (em Semana): grade da semana com A/B/C/Força e jiu, já com feito / faltou / adiado.
- “Lembrete no iPhone”: baixa um .ics da semana (alerta 1h antes). Sem servidor. Depois de adiar, baixa de novo.
- Chaves: foco.v1 / dieta / corpo iguais. Grade e adiamentos em foco.extra.v1.grade (além do pump).

# FOCO v5.3 (marcar dias que passaram — 05/12)
- Dias passados na Agenda, na Grade (toque no dia) e no detalhe do dia: por item, “Fui” e “Não fui”, com Desfazer.
- Fui na musculação marca o treino como feito, sem precisar das cargas (conta na meta x/4). Dá pra “Lançar cargas” depois.
- Fui no jiu entra em foco.v1.jiu (mesmo lugar de sempre) e conta na meta y/5.
- Não fui marca “faltou”. Em dia passado, não empurra o treino (diferente do “Não fiz hoje”, que adia).
- Se ele marca Fui numa letra diferente da planejada (ex.: A na quinta), a rotação A→B→C vale pros dias seguintes.
- Chaves iguais: jiu feito em foco.v1; faltas e adiamentos em foco.extra.v1.grade.

# FOCO v5.4 (ajuste Treino B — 07/12)
- Treino B: sai "Avanço em 3 direções (frente, lado, diagonal)" e sai o finisher "Contagem regressiva (Dan Reynolds)". Finisher fica só no C.
- Mobilidade de quadril continua no B. A, C e Força inalterados. Cabeçalho do B: 8 exercícios · 27 séries · ~60 min.
- Ids de imagem/demo do avanço (avanco3) continuam no código, sem uso. Chaves localStorage iguais. plan.json/widgets inalterados.

# FOCO v5.5 (lanchonete da academia na Dieta — 11/12)
- Aba Dieta: novo card recolhível "Lanchonete da academia · Energy Bar" abaixo das orientações da nutricionista, com botões Pré-treino / Pós-treino.
- Pré-treino: shakes de whey leves (Super Mocha, Banana Nut, Açaí Power, Energy, Pitaya Fit, Passion Fruit, Mango Fruit) e lanches rápidos (Pão Energy Fit, Panqueca, Tapioca de Banana c/ Queijo).
- Pós-treino: opções de patinho (Combo Maromba de Patinho em destaque, Escondidinho, Cuscuz Recheado, Tapioca/Crepioca de Patinho, Sanduíche Natural), de ovo (Box Combo 1 e 2, Tapioca/Crepioca de Ovo Mexido, Toast Natural, Avocado com ovo), shakes mais encorpados (Big Banana, Choco Banana, Morangurt, Staff Açaí, Staff Duo) e adicionais. Aviso: cozinha encerra 30 min antes do fechamento.
- Sem opções de atum e sem opções de frango. Plano da nutricionista (DIET_CONTENT) intacto. Só leitura: nenhuma chave localStorage nova.

# FOCO v5.6 (nova ordem do Treino A — 11/12)
- Treino A reordenado a pedido do Francisco: Supino reto → Desenvolvimento na máquina → Francês → Tríceps polia → Mergulho assistido → Elevação lateral sentado → Elevação lateral na polia (unilateral) → Crucifixo inverso máquina → Incline dumbbell press → Voador sentado.
- Aquecimento (rotação externa + 1–2 séries leves de supino) igual. Mesmos 10 exercícios, ids, séries, reps, descanso, cargas e dicas. B, C e Força inalterados.
- Remada alta NÃO entrou (ele pediu pra deixar como estava). Dieta/Energy Bar da v5.5 intacta. Chaves localStorage iguais.

# FOCO v5.7 (meta semanal de jiu 5 → 3 — 12/12)
- Meta semanal de jiu-jitsu nas férias passa de 5 para 3, a pedido do Francisco. Musculação continua 4. Dias e horários da semana iguais (o jiu segue na agenda nos mesmos dias).
- App: `JIU_FERIAS = 3` (code.js) e texto da Semana “Meta da semana: 3 jiu + 4 musculação.” (src/ui2.js). Os “/5” do jiu (meta, resumo da semana) passam a “/3” pela constante.
- plan.json: `meta.jiu = 3`. Widget Scriptable (widgets/FOCO.js): fallback `meta.jiu = 3` e `jiuTarget` padrão 3.
- v5.5 (Energy Bar) e v5.6 (ordem do Treino A) intactas. Chaves localStorage iguais.

# FOCO v5.8 (pausar / retomar treino — 12/12)
- Treinos A, B, C e F: no cartão do topo, abaixo do tempo, novo "Tempo de treino" (relógio m:ss ao vivo) com botão "⏸ Pausar".
- Pausar: grava `pausedAt` no rascunho do treino em foco.v1 na hora (continua pausado se fechar/atualizar o Safari). Mostra o aviso "⏸ Pausado", troca o botão por "▶ Retomar treino" e a aba do treino mostra "Pausado".
- Retomar: soma o tempo pausado em `pausedMs`, limpa `pausedAt` e o relógio continua de onde parou.
- Hoje: se algum treino está pausado, aparece no topo "⏸ Treino X pausado" com botão "Retomar" (retoma e abre o treino).
- Duração salva ao finalizar (e o resumo) desconta o tempo pausado, inclusive se finalizar com o treino pausado.
- Descanso (Força / botões de descanso): ao pausar, o descanso em andamento fica parado mostrando "descanso pausado" e volta a contar ao retomar. O descanso não fica salvo, então depois de atualizar a página ele não volta (como antes).
- Compatível com treino em andamento do formato antigo: sem `pausedAt`/`pausedMs` conta como não pausado. Chaves localStorage iguais. v5.5, v5.6 e v5.7 intactas.

# FOCO v5.9 (frase motivacional ao começar o treino — 12/12)
- Treinos A, B, C e F: cartão de frase logo abaixo do cartão do topo (antes da fase e dos exercícios), com a frase em itálico, o autor embaixo só quando tem autor, e um botão pequeno "↻" (Outra frase) à direita.
- Banco com 32 frases em português: 11 com autor (Conor McGregor, Tom Brady, David Goggins, Michael Jordan, Muhammad Ali, Arnold Schwarzenegger) e 21 sem autor.
- A frase aparece já ao abrir a tela do treino e fica fixa quando o treino começa: `quoteIdx` é gravado no rascunho em foco.v1, então não muda ao marcar série, pausar ou atualizar. Treino em andamento do formato antigo (ex.: Treino C) sem `quoteIdx` ganha uma frase ao abrir, sem perder nada.
- Sem repetição: as últimas 8 frases sorteadas ficam em `foco.quote.v1` e não voltam a sair. Chaves antigas iguais.
- v5.5, v5.6, v5.7 e v5.8 (pausar/retomar) intactas.

# FOCO v5.10 (botão 🏝️ Ilha · Atalho "FOCO Descanso" — 13/12)
- Novo botão compacto "🏝️ Ilha" que abre `shortcuts://run-shortcut?name=FOCO%20Descanso&input=text&text=<segundos>` pra jogar o descanso na Dynamic Island.
- Na barra de descanso (embaixo), ao lado do "Parar", enquanto a contagem roda: manda os segundos que faltam. Também aparece na barra de descanso pausado (v5.8), com os segundos guardados. O link é atualizado a cada segundo junto com a contagem.
- Na barra rápida do treino, ao lado de "Descanso 2:00" e "Descanso 3:00": manda 90 s, ou os segundos que faltam se tiver um descanso rodando. O link é atualizado na hora do toque.
- É um link `<a href>` sem target, então o Safari/PWA abre o Atalho direto, sem aba vazia.
- v5.5 a v5.9 intactas. Chaves localStorage iguais.

## FOCO v5.11
- Cartão com foto "Construindo hoje" logo abaixo da frase motivacional nos treinos A, B, C e F (158px, borda vermelha sutil, degradê escuro embaixo, texto branco).
- Jiu-jitsu: banner "Rumo à faixa roxa · Faixa azul 1º grau · construindo os próximos graus no tatame" (img/build-J.jpg) na aba Hoje, entre a agenda do dia e "Meta da semana" (não existe tela própria de jiu).
- Fotos em /workspace/foco_site_v5/img/build-{A,B,C,F,J}.jpg, caminhos relativos img/...
- Atenção: build-B.jpg é a foto de barra fixa/costas e build-C.jpg é o agachamento. Como no app o Treino B é Pernas e o C é Costas, o Treino B mostra img/build-C.jpg ("Pernas explosivas e core atlético") e o Treino C mostra img/build-B.jpg ("Costas em V, bíceps e sua 1ª barra fixa").
- Recursos v5.5 a v5.10 mantidos. Não publicado.

## FOCO v5.12
- Treinos A, B, C e F: novo "Progresso do treino" dentro do cartão do topo, no lugar da barrinha antiga de séries. Mostra "X/Y exercícios · X/Y séries" à esquerda, a % em negrito à direita e uma barra de 8px (trilho escuro, preenchimento vermelho; verde ao chegar em 100%). Atualiza na hora ao marcar ou desmarcar série.
- Contagem: séries de trabalho dos exercícios + séries da barra fixa da jornada (Treino C, conta como 1 exercício). Exercício conta como feito quando todas as séries dele estão marcadas. Aquecimento, finisher e cárdio (marcações opcionais) não entram, pra dar pra chegar em 100%.
- Totais: A 10 exercícios/32 séries · B 8/27 · C 11/35 (inclui barra fixa) · F 5/17.
- Fotos v3 em img/build-{A,B,C,F,J}.jpg e recursos v5.5 a v5.11 mantidos. Não publicado.

## FOCO v5.12 (ajuste)
- "Progresso do treino": o subtítulo agora mostra quantos exercícios faltam: "1/10 exercícios · faltam 9 · 4/32 séries", "9/10 exercícios · falta 1 · 29/32 séries" e, no fim, "10/10 exercícios · treino completo!" com "32/32 séries" na linha de baixo.
- Novo botão compacto "📲 Atalho" na linha do título do bloco, à direita. Abre `shortcuts://run-shortcut?name=FOCO%20Progresso&input=text&text=...` com o progresso atual, ex.: "Treino A · 13% · Faltam 9 exercícios (4/32 séries)", "Treino A · 91% · Falta 1 exercício (29/32 séries)", "Treino A · 100% · Treino completo! (32/32 séries)". Atualiza a cada série marcada/desmarcada.
- Botão "🏝️ Ilha" (FOCO Descanso) sem mudança. Não publicado.

## FOCO v5.13 (Mural de Mentalidade)
- Evolução › Fotos: novo cartão "Mentalidade · Referências · foco e disciplina" logo abaixo de "Referências de shape" (as inspo-*), com grade 3×3 (gap 8px) de 9 retratos 3:4: Goggins, Tom Brady, McGregor, Jon Jones, Arnold, CR7, Messi, Kobe e Jordan. Moldura escura de 10px com borda vermelha sutil e nome em caixa alta embaixo. Tocar no retrato abre o visualizador de tela cheia já existente com o nome completo.
- Retratos reais (Wikimedia Commons), padronizados em estilo foto de RG: 360×480, JPEG progressivo q84, preto e branco de alto contraste, olhos a ~40% do topo, cabeça centralizada e com o mesmo tamanho, exposição do rosto normalizada, vinheta/foco escuro igual em todos. Arquivos img/idol-{goggins,brady,mcgregor,jones,arnold,cr7,messi,kobe,jordan}.jpg.
- Obs.: a foto do Goggins é de baixa resolução (única frontal e livre achada); Kobe e Jordan estão com sorriso leve.
- v5.5 a v5.12 mantidos (barra de progresso do treino + 📲 Atalho, fotos build-*, 🏝️ Ilha, 32 frases, pausar/retomar, meta 3 jiu, ordem do Treino A, Energy Bar). Não publicado.

## FOCO v5.14 (Mural de Mentalidade: 18 retratos)
- Evolução › Fotos, cartão "Mentalidade": a grade passa de 9 para 18 retratos (3 colunas × 6 linhas), no mesmo estilo RG padronizado (360×480, P&B alto contraste, mesma vinheta e enquadramento). Novos, nesta ordem: Muhammad Ali, Ayrton Senna, Khabib Nurmagomedov, Khamzat Chimaev, Charles do Bronx, Mike Tyson, LeBron James, Aaron Rodgers e Giannis Antetokounmpo.
- Saíram os nomes escritos embaixo dos retratos: agora aparecem só as fotos. O nome completo continua no visualizador ao tocar e no texto alternativo da imagem.
- Obs.: as fotos do Chimaev e do Rodgers são de resolução menor (melhores fotos livres frontais encontradas) e ficam um pouco mais suaves.
- v5.5 a v5.13 mantidos. Não publicado.

## FOCO v5.15 (Jiu maior, Antes do treino: visualize, fundo de ação, mural com 20)
- Banner do Jiu (Hoje, "Rumo à faixa roxa"): agora é alto, em 4:5 e largura total do cartão (362×453 px no celular de 390 px), com o recorte novo `img/build-J-tall.jpg` focado em você de costas com a faixa azul. O texto fica no topo, sobre um degradê escuro, e a faixa fica livre no meio. Toque no banner (dica "Toque para ampliar") para abrir em tela cheia (`img/build-J-big.jpg`).
- Novo cartão "Antes do treino: visualize" em dois lugares: na aba Hoje, logo abaixo do cartão principal (antes da agenda e do banner do Jiu), e na tela Treino, logo depois de "Construindo hoje". Mostra as 6 Referências de shape (fileira deslizável) e o mural de mentalidade com as 20 lendas em 4 colunas × 5 linhas, sem nomes. Toque em qualquer foto para ver em tela cheia. Dá para recolher pelo cabeçalho.
- Evolução › Fotos continua igual (Referências de shape + Mentalidade em 3 colunas), só com o mural atualizado para 20 retratos.
- Mural: a foto do Aaron Rodgers foi trocada por uma foto verificada dele (Wikimedia Commons, categoria "Aaron Rodgers"). Entraram Pelé e Neymar no mesmo padrão RG (360×480, P&B), fechando 20 retratos.
- Chimaev: conferido que o recorte do retrato é o Khamzat Chimaev (o homem de regata à direita na foto com o Adam Shamsiev), comparando com o still de 2022 do Commons. Mantido.
- Novo fundo de ação na tela Treino: 14 fotos de ação das lendas (`img/act-*.jpg`, recortadas em pé para o celular, lado maior 1080 px, todas ≤120 KB) misturadas com as 6 Referências de shape, 20 imagens no total. Troca a cada 45 s com fade suave (1,6 s), com desfoque leve e camada escura para o texto continuar legível. Botão "Fundo com as lendas em ação" logo abaixo do cartão visualize, na tela Treino, liga/desliga (ligado por padrão; a escolha fica salva). O fundo só aparece na tela Treino.
- Fotos de ação: Goggins correndo a Badwater 2007; Brady lançando no Super Bowl XLVI; Rodgers lançando (2018); Arnold levantando peso nas filmagens de Pumping Iron; Ali golpeando Liston (1964); Tyson golpeando Holmes (1988); Jordan na enterrada do concurso de 1985; Senna na McLaren no GP da Inglaterra de 1993; CR7 correndo com a bola (2009); Messi cobrando pênalti (Copa 2018); Pelé marcando gol de cabeça (Copa 1970); Neymar em jogada contra a Croácia (Copa 2014); Kobe prestes a enterrar (2008); LeBron enterrando (2011). Todas do Wikimedia Commons, com a identidade conferida pelas categorias do arquivo.
- Fora do fundo por falta de foto real de luta no Commons: McGregor, Jon Jones, Khabib, Chimaev e Charles do Bronx (continuam no mural). Giannis ficou de fora para manter o fundo em 14 fotos de ação.
- v5.5 a v5.14 mantidos. Não publicado.

## FOCO v5.16 (complemento do Progresso do treino — 14/12, feito pelo Claude)
- Só acrescenta; o "Progresso do treino" da v5.12 (barra, %, 📲 Atalho) ficou igual e é ele que faz a contagem (workoutProgress).
- Anel por exercício: o número de cada exercício (e da barra fixa no C) fica dentro de um anel que enche a cada série marcada e vira ✓ quando fecha (ringHtml).
- Aviso de 100%: ao marcar a última série aparece "Treino X 100% fechado! 💪" e, abaixo do Progresso do treino, o quadro "🏁 Treino fechado" com botão Finalizar (watchProg, fullBanHtml).
- Hoje: botão "Continuar treino X · 67%" quando há treino aberto.
- Atenção para quem gera o index.html a partir de outra cópia: puxe o index.html do GitHub antes, senão este complemento some. Chaves localStorage iguais.

## FOCO v5.17 (Dieta com fotos + fundo do treino a cada 20 s)
- Aba Dieta mais visual, só no visual: refeições, horários, itens, quantidades, substituições, orientações e cardápio da Energy Bar continuam iguais.
- Banner no topo da Dieta (foto de mesa de café da manhã) com o tipo do dia e o contador de refeições de hoje.
- Cada refeição virou um cartão com foto no topo, degradê escuro e horário + nome (com emoji) por cima; selo "Feito" na foto quando marcada. O botão Marcar/Feito continua igual.
- Ícones/emoji em cada item (aveia, leite, whey, banana, frutas, pão, queijo, carne, arroz, feijão, legumes, suco, chá...) e nos títulos "Opção doce" / "Opção salgada". Pequena legenda por refeição (ex.: "arroz · feijão · carne · salada").
- Energy Bar: cabeçalho com foto de açaí; cada grupo ganhou uma foto (shake de banana, torrada com pasta de amendoim e banana, carne desfiada, ovos mexidos). Nenhuma foto com atum.
- Fotos reais do Wikimedia Commons, livres:
- `img/food-hero.jpg` (900×393, 64 KB) — File:Wholesome Breakfast Spread.jpg — Sannidhishetty — CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Wholesome_Breakfast_Spread.jpg
- `img/food-cafe.jpg` (720×313, 61 KB) — File:Healthy Oatmeal with Berries.jpg — FitTasteTic — CC BY-SA 2.0 — https://commons.wikimedia.org/wiki/File:Healthy_Oatmeal_with_Berries.jpg
- `img/food-supl.jpg` (720×313, 34 KB) — File:Vitamin E (31992676570).jpg — Oregon State University — CC BY-SA 2.0 — https://commons.wikimedia.org/wiki/File:Vitamin_E_(31992676570).jpg
- `img/food-almoco.jpg` (612×266, 41 KB) — File:Brazilian lunch, 2012.jpg — Sebástian Freire — CC BY-SA 2.0 — https://commons.wikimedia.org/wiki/File:Brazilian_lunch,_2012.jpg
- `img/food-lanche.jpg` (720×313, 24 KB) — File:Protein shake.jpg — Sandstein — CC BY 3.0 — https://commons.wikimedia.org/wiki/File:Protein_shake.jpg
- `img/food-pre.jpg` (720×313, 16 KB) — File:Grape Juice.jpg — Augustus Binu/ facebook — CC BY-SA 3.0 — https://commons.wikimedia.org/wiki/File:Grape_Juice.jpg
- `img/food-jantar.jpg` (720×313, 36 KB) — File:Smoked chicken and avocado wrap.jpg — Takeaway — CC BY-SA 3.0 — https://commons.wikimedia.org/wiki/File:Smoked_chicken_and_avocado_wrap.jpg
- `img/food-cha.jpg` (720×313, 33 KB) — File:Glass of chamomile tea.jpg — Greg — CC BY-SA 2.0 — https://commons.wikimedia.org/wiki/File:Glass_of_chamomile_tea.jpg
- `img/food-agua.jpg` (720×313, 22 KB) — File:Glass of Water (50838445027).jpg — Alabama Extension — CC0 — https://commons.wikimedia.org/wiki/File:Glass_of_Water_(50838445027).jpg
- `img/food-eb.jpg` (800×307, 48 KB) — File:Açaí na tigela - Acai bowl.jpg — Joe Crawford from San Diego, California, USA — CC BY 2.0 — https://commons.wikimedia.org/wiki/File:A%C3%A7a%C3%AD_na_tigela_-_Acai_bowl.jpg
- `img/food-eb-shake.jpg` (720×300, 19 KB) — File:Banana Smoothie.jpg — Ourlibrary — CC0 — https://commons.wikimedia.org/wiki/File:Banana_Smoothie.jpg
- `img/food-eb-pao.jpg` (720×300, 45 KB) — File:Peanut butter and banana on toasted homemade bread - Massachusetts.jpg — Daderot — CC0 — https://commons.wikimedia.org/wiki/File:Peanut_butter_and_banana_on_toasted_homemade_bread_-_Massachusetts.jpg
- `img/food-eb-patinho.jpg` (720×300, 50 KB) — File:Shredded beef.jpg — David Boté Estrada from Suzhou, People's Republic of China — CC BY-SA 2.0 — https://commons.wikimedia.org/wiki/File:Shredded_beef.jpg
- `img/food-eb-ovos.jpg` (720×300, 36 KB) — File:Scrambled Eggs at Cracker Barrel.jpg — Studio Sarah Lou — CC BY 2.0 — https://commons.wikimedia.org/wiki/File:Scrambled_Eggs_at_Cracker_Barrel.jpg
- Fundo de ação na tela Treino: troca a cada 20 s (antes 45 s). Não havia texto na tela citando 45 s.
- Chaves e resto do app inalterados.

## FOCO v5.17 (junção: Dieta com fotos + complemento do Progresso do treino)
- Junta num só index.html as duas mudanças chamadas de v5.16: a Dieta com fotos e o fundo do treino a cada 20 s (nossa) e o complemento do Progresso do treino (anel por exercício, aviso de 100%, "Continuar treino X · %" em Hoje, commit e9e9b84 do Claude), que tinha sido sobrescrito. As duas estão mantidas. Não publicado.

## FOCO v5.18 (Destaque na Dieta: Ovos cremosos do reel)
- Novo cartão "⭐ Destaque" na aba Dieta, logo abaixo do banner do topo e antes das refeições: receita "Ovos cremosos – o melhor ovo da sua vida" do reel da nutricionista @lauramalheirosnutri (https://www.instagram.com/reel/Dgh5K7pReGk/).
- Visual: borda e brilho dourados, selo "⭐ Destaque", foto grande do prato (`img/food-ovos-cremosos.jpg`, 720×313, 36 KB, quadro 114,8 s do reel).
- Ingredientes com emoji e a dica do fogo baixo sempre visíveis. Modo de preparo em 6 passos, aberto por padrão, com botão para esconder/mostrar e uma foto dos ovos na frigideira (`img/food-ovos-cremosos-pan.jpg`, 480×256, 20 KB, quadro 94,0 s).
- Botão "▶ Ver o reel no Instagram" abre o reel em nova aba.
- Fotos: quadros do próprio reel enviado pelo Francisco.
- Refeições, quantidades, substituições, orientações e Energy Bar iguais. Não publicado.

## FOCO v5.19 (Micah Parsons nas lendas)
- Mural de Mentalidade: entra o retrato do Micah Parsons (Packers, nº 1), no mesmo padrão dos outros (360×480, P&B, sem nome embaixo; o nome "Micah Parsons" aparece só na tela cheia). Agora são 21 retratos, nas 3 colunas de Evolução › Fotos e nas 4 colunas do "Antes do treino: visualize" (Hoje e Treino). Arquivo `img/idol-parsons.jpg`.
- Fundo de ação na tela Treino: entra `img/act-parsons.jpg` (Parsons em campo com o uniforme branco dos Packers e capacete), no fim da rotação, que continua trocando a cada 20 s. Agora são 21 imagens no fundo.
- Frases motivacionais: entra uma frase nova sem autor, no mesmo estilo das frases sem autor que já existiam: "Pressione o jogo inteiro. Cada jogada é a sua chance de chegar primeiro."
- Fotos: Wikimedia Commons, categoria "Micah Parsons", CC BY-SA 4.0, All-Pro Reels. Retrato: File:2025 Commanders at Packers Micah Parsons (cropped).jpg. Fundo: File:2025 Commanders at Packers 12.jpg.
- Anéis por exercício, aviso de 100%, Dieta com fotos, destaque Ovos cremosos e o resto do app iguais. Não publicado.

## FOCO v5.20 (quadros começam fechados)
- Pedido do Francisco: "quando abre queria que estivesse fechado ao invés de aberto esse quadro e o do jiu jitsu tbm em todas as abas que estiver".
- "Antes do treino: visualize" (Hoje e Treino): já era recolhível, mas vinha aberto. Agora começa fechado. O cabeçalho continua o mesmo, com o botão "ver" + seta para baixo; aberto, mostra "fechar" + seta para cima.
- Quadro do jiu-jitsu "Rumo à faixa roxa" (Hoje; é a única aba onde esse quadro aparece): ganhou um cabeçalho recolhível no mesmo estilo, "Jiu-jitsu · Rumo à faixa roxa", com o botão "ver" + seta, e começa fechado. Aberto, tocar na foto continua abrindo em tela cheia ("Toque para ampliar").
- Mural de Mentalidade (Evolução › Fotos): ganhou cabeçalho recolhível no mesmo estilo ("Mentalidade · Mural · foco e disciplina", botão "ver" + seta) e começa fechado. As "Referências de shape" dessa aba não mudaram.
- O estado aberto fica só na memória: recarregar ou reabrir o app começa tudo fechado, e trocar de aba ou de seção também fecha. Nada é salvo no aparelho.
- Na aba Treino, o cartão "Construindo hoje" não é o quadro do jiu-jitsu e ficou igual.
- Anéis por exercício, aviso de 100%, destaque Ovos cremosos, fundo do treino a cada 20 s, Micah Parsons e o resto do app iguais. Não publicado.
