# SPEC de vídeos da Prika — v3 (17/12/2026, correções de Karolaine: voz e movimento natural)

## Voz oficial da Prika (aprovada em 17/12/2026 — amostra D)
- Voz de fada da floresta, feminina, doce e expressiva, com sentimento e sem dureza.
- Base: "Twinkling Confetti" (`avocado_v2:vd_c8_pt_br_44a5a076a669`), velocidade 92, pitch +10%, eco leve de floresta (110 ms, 15%), lowpass 8 kHz, loudnorm −16 LUFS.
- Amostra aprovada: `workspace/tiktok-prika/video2-clipes/audio-voz-fada/prika-voz-fada-amostra-d.mp3`.
- **Nunca gravar na voz padrão** (saiu masculina e dura no vídeo 2 v1 e foi reprovada). Toda narração nova é gravada explicitamente nessa voz-base, com pausas naturais entre frases, e conferida antes de montar.

## Movimento natural e realista (correção de Karolaine em 17/12/2026)
Problema apontado: "a prika tem movimentos muito estaticos nada naturais, o rosto dela não se movimenta, braços duros". A partir daqui, todo prompt de clipe inclui obrigatoriamente:
1. **Rosto vivo:** piscar natural, sobrancelhas que sobem/descem com a expressão, sorriso que nasce e muda durante o clipe, olhar que acompanha a ação (olha para o objeto, depois para a câmera), micro-movimentos de cabeça (inclinar, acenar leve). Nada de rosto congelado de boneca. Sem sincronia labial (a narração é off), mas a boca pode sorrir/abrir levemente em reação.
2. **Corpo solto:** ombros relaxados, braços com articulação natural (cotovelo e pulso dobrando), peso do corpo mudando de um pé para o outro, leve balanço do tronco ao gesticular. Nada de braço reto e duro se movendo como robô.
3. **Movimento secundário:** cabelo e laço balançando de leve com o gesto, asas batendo suavemente de vez em quando, vestido/avental com movimento de tecido, vaga-lumes e luz da lanterna vivos ao fundo.
4. **Gestos com intenção:** cada gesto tem começo, meio e fim com aceleração/desaceleração natural (ease in/out), nunca velocidade constante de máquina. Pausas curtas entre gestos, como uma pessoa de verdade.
5. **Mãos expressivas:** dedos que se abrem/fecham naturalmente ao pegar, apontar e soltar; mão que não está na ação descansa ou gesticula de leve — nunca fica travada no ar.
6. **QA de naturalidade:** além do checklist de inventário/contagem, conferir frames do clipe: o rosto mudou entre início/meio/fim? Os braços dobram? Há movimento secundário? Clipe com Prika estática/duro = reprovado, regenerar ou cortar o trecho morto.
7. **Prompt padrão de movimento (incluir em todo clipe, adaptando a ação):** "lively natural animation, expressive face with blinking eyes, raised eyebrows and a changing warm smile, gaze following the action, relaxed shoulders, arms bending naturally at elbows and wrists, gentle body sway and weight shift, hair bow and wings moving softly with secondary motion, gestures with natural ease-in ease-out timing, no stiff robotic movement, no frozen doll face".

## Ação fisicamente ancorada — proibido efeito sem causa (correção de Karolaine em 17/12/2026)
Problema apontado: no C2 do vídeo 3, o fio de molho saiu da mão fechada da Prika sem ela segurar a tigelinha — efeito sem causa visível. Ela exigiu: **antes de gerar, o prompt deve exigir explicitamente que esse tipo de problema não se reproduza.** Regras obrigatórias em todo clipe:
1. **Toda substância tem fonte visível:** líquido, fio, colherada ou ingrediente só pode sair do recipiente/colher que a Prika está segurando na mão, visível no quadro. Nada sai da mão, do dedo, do ar ou de fora do quadro.
2. **Objeto da ação começa na mão dela ou ela pega visivelmente:** se a etapa é despejar/colocar, o quadro inicial já mostra o recipiente inclinado sobre o destino OU o prompt descreve ela pegando o recipiente com as duas mãos antes de despejar. Nunca "despeja" sem recipiente na mão.
3. **Recipiente esvazia de verdade:** o nível do recipiente de origem desce conforme o destino enche; no fim, origem vazia (ou no nível descrito) e destino no nível do quadro seguinte. Ingrediente não se duplica: o que entrou no pote saiu da tigelinha.
4. **Contato físico contínuo:** colher/recipiente toca ou fica logo acima do destino durante a transferência; nada flutua, nada atravessa vidro/mão/corpo.
5. **Prompt padrão anti-alucinação (incluir em todo clipe de transferência, adaptando os objetos):** "she holds the small bowl with both hands and pours from the bowl itself, the stream comes only from the rim of the bowl she is holding, never from her hand or fingers, the bowl visibly empties as the jar fills, no floating objects, no morphing, no duplicated ingredients, every object keeps its shape and count".
6. **QA de causa e efeito:** conferir frames do meio do clipe: a fonte do fio/colherada é o recipiente na mão? O recipiente esvaziou? Se o efeito aparece sem causa, o clipe reprova inteiro, sem trecho aproveitável daquela etapa.

---

# SPEC v2 (16/12/2026, correção de Karolaine)

Motivo da v2: o vídeo 1 v1 perdeu itens no meio, dobrou de forma incorreta e trocou a personagem numa cena. A partir daqui, **nenhum vídeo é gerado sem mapeamento passo a passo da ação real**, e o prompt de cada clipe segue esse mapeamento literalmente. Alucinação, item sumindo/aparecendo ou quebra de continuidade = clipe reprovado, regenerar.

## Regra geral — mapear antes de gerar (vale para todos os vídeos)

1. **Inventário fechado de objetos.** Antes de gerar, listar TODOS os objetos da cena com nome, quantidade, cor/material e posição inicial (esquerda/centro/direita). Nenhum objeto fora do inventário pode aparecer; nenhum do inventário pode sumir. Objetos “de fundo” decorativos ficam fixos e fora da área de ação.
2. **Uma ação por clipe.** Cada clipe faz UMA etapa da tarefa. Se a tarefa tem 5 etapas, são 5 clipes — nunca comprimir duas etapas num clipe só para caber no limite.
3. **Micro-passos numerados.** Cada etapa é decomposta em micro-passos na ordem real de uso (ex.: abrir → segurar as bordas → dobrar o terço esquerdo → alisar → dobrar o terço direito → alisar). O prompt descreve os micro-passos nesta ordem, com qual mão faz o quê.
4. **Quadro inicial e quadro final descritos.** Cada clipe começa e termina numa composição descrita por escrito (posição da Prika, de cada objeto e das mãos). O quadro final de um clipe é o quadro inicial do próximo: mesma bancada, mesmos objetos nas mesmas posições, mesma câmera.
5. **Câmera fixa por clipe.** Sem corte interno, sem zoom, sem giro. Movimento da Prika lento e contínuo; nada é jogado, sacudido ou “voa” — tecido e objetos só se movem na mão dela, em contato com a bancada sempre que possível.
6. **Contagem de itens em cada cena.** No início e no fim de cada clipe, conferir: quantidade de itens = inventário. Item que entra/sai de cena só com movimento natural visível (pegar, guardar, fechar).
7. **Identidade travada.** Referência Prika v2 em toda geração + âncora textual completa (cabelo, laço sempre do mesmo lado, orelhas, asas, vestido de folhas, avental creme com bolso em coração). Se um clipe trocar a personagem, ele é descartado inteiro — nunca “aceitar porque é rápido”.
8. **QA quadro a quadro com checklist do inventário.** Extrair frames de cada clipe e conferir item a item: personagem, inventário completo, micro-passos na ordem, mãos/dedos, texto inexistente na cena. Qualquer falha = regenerar aquele clipe antes de apresentar.
9. **Narração manda no tempo, não o contrário.** Os tempos de corte seguem as frases da narração; se uma etapa precisa de mais tempo para ser mostrada direito, a narração/roteiro se ajusta — nunca acelerar a ação até virar alucinação.

## Vídeo 1 v2 — Jogo de lençol dentro da fronha (mapeamento)

### Inventário fechado (exatamente 3 peças, nada além)
- **Peça A — lençol de baixo:** tecido creme liso com borda verde-sálvia, sem estampa.
- **Peça B — lençol de cima:** idêntico à peça A (mesmo tecido, mesma borda).
- **Peça C — fronha:** mesmo tecido creme com borda verde-sálvia, abertura com aba interna (tipo envelope).
- Cenário fixo fora da ação: bancada de madeira da toca, prateleira ao fundo com potes sem rótulo e ervas penduradas. **Sem pilha de lençóis, sem pacotes extras, sem prateleira bagunçada** (foi o que fez item sumir na v1).

### Posições iniciais (quadro de abertura)
Bancada vista de frente, câmera fixa. Da esquerda para a direita sobre a bancada: peça A dobrada em retângulo, peça B dobrada em retângulo igual, peça C (fronha) dobrada ao meio. Prika atrás da bancada, centrada, laço do mesmo lado da referência.

### Clipe 1 — Gancho (frase 1 da narração)
1. Prika olha para a câmera, sorriso travesso.
2. Mão direita faz gesto de “vem cá” (dedos dobrando para dentro, 2x, devagar).
3. Mão esquerda aponta para as 3 peças sobre a bancada.
Quadro final = quadro inicial (3 peças intactas nas posições).

### Clipe 2 — Dobrar o lençol de baixo (peça A)
Começa com a peça A já aberta e esticada como um retângulo plano no centro da bancada (peças B e C visíveis e intactas à direita, sem serem tocadas).
1. Prika alisa o retângulo com as duas palmas, do centro para as bordas.
2. Mão esquerda levanta a borda esquerda e dobra o terço esquerdo para dentro, alinhando a borda ao centro. Alisa com a palma.
3. Mão direita levanta a borda direita e dobra o terço direito por cima do esquerdo. Alisa. (Agora é uma faixa comprida e estreita.)
4. As duas mãos dobram a metade de baixo da faixa para cima, alinhando as bordas. Alisa.
5. Dobra ao meio mais uma vez, bordas alinhadas. Alisa.
Quadro final: peça A = retângulo pequeno e arrumado à esquerda; B e C intactas à direita. Contagem: 3 peças.

### Clipe 3 — Dobrar o lençol de cima (peça B)
Mesma coreografia do clipe 2, com a peça B aberta no centro; peça A dobrada visível à esquerda (não tocar), peça C intacta à direita.
1. Alisar o retângulo com as duas palmas.
2. Dobrar o terço esquerdo para dentro, alinhar, alisar.
3. Dobrar o terço direito por cima, alinhar, alisar.
4. Dobrar a metade de baixo para cima, alinhar, alisar.
5. Dobrar ao meio, alinhar, alisar.
6. Prika desliza a peça B dobrada para cima da peça A, formando uma pilha de 2 retângulos iguais à esquerda.
Quadro final: pilha A+B à esquerda, fronha C à direita. Contagem: 3 peças (2 empilhadas + 1).

### Clipe 4 — Guardar na fronha (peça C)
1. Prika pega a fronha C com as duas mãos e abre a boca da fronha voltada para a câmera, segurando as duas bordas da abertura.
2. Deita a fronha aberta sobre a bancada, abertura virada para a pilha A+B.
3. Com as duas mãos, desliza a pilha A+B para dentro da fronha, devagar, até sumir por completo dentro dela (a pilha entra inteira, sem desmontar).
4. Alisa o pacote com as palmas.
5. Dobra a aba interna da fronha para dentro, por cima dos lençóis, fechando como envelope. Alisa.
Quadro final: um único pacote retangular creme com borda verde-sálvia no centro da bancada. Contagem: 1 pacote (as 3 peças dentro dele).

### Clipe 5 — Prova e pergunta (frases finais)
1. Prika segura o pacote com as duas mãos, na altura do peito, mostrando para a câmera.
2. Coloca o pacote de volta no centro da bancada e alisa uma vez.
3. Aponta para a câmera com a mão direita, sorriso travesso, na pergunta final.
Quadro final: Prika atrás da bancada, pacote centrado. Nenhum outro item sobre a bancada.

### O que NÃO fazer (erros da v1)
- Pilha bagunçada/prateleira cheia de peças parecidas (item some e ninguém nota).
- Dobrar “no ar”, sacudir tecido, jogar peça para o lado.
- Duas etapas no mesmo clipe (dobrar os dois lençóis de uma vez).
- Pacotes extras “iguais” ao fundo para provar organização.
- Aceitar clipe com personagem divergente por falta de crédito: espera a próxima janela.
