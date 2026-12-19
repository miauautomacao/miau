# Spec de Produção de Vídeos — Canal no Bilibili

Versão 1.2 · 18/12/2026 · Aprovada como padrão do canal por Karolaine Brandelero

Este documento padroniza todos os vídeos do canal: os curtos de demonstração
(como a demo do NEURAL LAB, 80 s) e os longos de conhecimento/sistema
(8–20 min). Todo episódio novo nasce deste spec; desvios são registrados no
painel da Forja de Vídeos com o motivo.

## 1. Posicionamento do canal

- **Nicho:** IA aplicada, tecnologia e conhecimento — construir e testar
  sistemas reais de IA, não curso-maratonas nem review de gadget.
- **Diferencial:** sistemas reais da Karolaine (Me Recruta, NEURAL LAB,
  PULSE, ORBIT, FLUXO, design systems) mostrados funcionando, com o
  raciocínio de engenharia por trás.
- **Idioma:** chinês simplificado em título, textos de tela, legendas e
  narração. Termos técnicos consagrados podem ficar em inglês (RAG, LLM,
  embedding) acompanhados da explicação em chinês na primeira menção.
- **Promessa de cada vídeo:** uma pergunta clara respondida com evidência
  visual — nunca só opinião.

## 2. Formatos padrão

### 2.1 Curto de demonstração (60–120 s)
- Sem narração ou com narração mínima; texto de tela carrega a mensagem.
- Estrutura: gancho visual (0–5 s) → demonstração em 3–4 beats →
  pergunta final para danmaku/comentários.
- Uso: testar formato, atrair para a série, reaproveitar cenas dos longos.

### 2.2 Conhecimento animado (3–8 min)
- Narração em chinês (Kokoro-82M) + animação determinística por código.
- Estrutura: pergunta → metáfora visual → mecanismo passo a passo →
  exemplo real → resumo em uma frase → gancho do próximo episódio.
- Uso: conceitos (embedding, alucinação, RAG, agentes) com retenção alta.

### 2.3 Sistema real (8–20 min)
- Captura roteirizada do sistema funcionando + diagramas + narração.
- Estrutura em capítulos: problema → arquitetura → construção/demo →
  teste/medição → trade-offs → resultado e próximos passos.
- Uso: autoridade e monetização (marcas de tecnologia pagam por esse
  formato); é o formato principal de receita do canal.

### 2.4 Apresentação do canal (60–90 s, fixado no perfil)
- Vídeo fixado na página do canal: quem é a Karolaine, a promessa de
  episódio diário de ~5 min acompanhando as novidades da IA e chamada
  explícita para seguir o perfil e ativar as notificações (点关注 +
  小铃铛), para não ficar de fora.
- Estrutura: gancho com manchetes de IA (0–5 s) → quem somos →
  promessa diária com montagem dos episódios → prova da sequência →
  chamada seguir/sino + pergunta para danmaku.
- Atualizar quando a promessa ou o formato do canal mudar.

### 2.5 Coletânea/temporada (20–45 min)
- Só após 4 vídeos publicados e medidos. Reúne episódios da mesma série
  com transições e capítulos, sem re-renderizar cenas aprovadas.

## 3. Especificação técnica

| Item | Padrão |
|---|---|
| Resolução | 1920×1080 (16:9) |
| Frame rate | 30 fps |
| Codec | H.264 (MP4), áudio AAC |
| Loudness | −14 LUFS integrado, pico máximo −1 dBTP |
| Legendas | SRT em chinês simplificado + textos queimados nas cenas-chave |
| Fonte | Noto Sans CJK SC (SIL OFL 1.1) |
| Voz | Kokoro-82M, mandarim (Apache-2.0) — nenhuma voz sem licença comercial clara |
| Trilha | Procedural e original; nenhum asset de terceiro sem licença registrada |
| Capa | 1920×1080, um elemento visual forte + título curto legível em miniatura |

## 4. Identidade visual

- Fundo escuro ou branco conforme a série, consistente dentro dela;
  nunca misturar os dois no mesmo episódio.
- Uma cor de assinatura por série, usada em títulos de cena, destaques e capa.
- Texto de tela: no máximo 2 linhas por vez, fonte grande, contraste alto,
  margem segura de 5% nas bordas (danmaku ocupa o topo).
- Diagramas sempre no mesmo estilo: caixas arredondadas, setas simples,
  um conceito por diagrama.
- Vinheta de abertura de até 2 s e encerramento de até 5 s, idênticos em
  todos os vídeos do canal.

## 5. Roteiro e cenas (forja de cenas)

- Todo episódio é um arquivo de dados: capítulos e cenas de 20–90 s
  (curtos: beats de 10–25 s).
- Cada cena declara: objetivo, texto/narração, visual, duração alvo e
  critério de aceite.
- Render cena a cena com cache: corrigir uma frase re-renderiza uma cena,
  nunca o vídeo inteiro.
- Gancho nos primeiros 5 s (curtos) ou 30 s (longos): mostrar o resultado
  ou a pergunta antes de explicar.
- Uma ideia por cena; se a cena precisa de "e também", ela vira duas.
- Números e afirmações técnicas só com fonte ou medição própria registrada
  no roteiro. Nada inventado.

## 6. QA obrigatório antes do corte final

1. Frames conferidos visualmente (início, meio e fim de cada cena).
2. Áudio: sem clipping, loudness no padrão, narração inteligível.
3. Texto chinês revisado (ortografia, quebra de linha, termos técnicos).
4. Legendas sincronizadas e completas.
5. Licenças de todos os assets registradas na biblioteca do painel.
6. Capa legível em tamanho de miniatura.
7. QA vermelho = não publica. Sem exceção.

## 7. Abordagem de títulos e capas (atrair o público do Bilibili)

Direção da Karolaine em 18/12/2026: títulos mais atrativos, um pouco
sensacionalistas, e capas que chamam, no padrão que o público do Bilibili
clica — para a pessoa entender o que realmente está acontecendo.

- **Título com tensão:** morte/fim de uma tecnologia conhecida, virada,
  número chocante ou pergunta provocativa + objeto concreto.
  Exemplos do padrão: “RAG这次真死了？”, “RAG结束了？”, “别再做向量库了！”,
  “2.36秒建完知识库”.
- **Sensacionalismo responsável:** a tensão é na embalagem, não no fato.
  O título pode perguntar “RAG morreu?”; o vídeo responde com o que
  realmente aconteceu, incluindo o que a manchete exagera. Nunca afirmar
  no título um fato que o vídeo não sustenta com fonte ou medição.
- **Capa que chama:** 2–6 caracteres enormes ou uma frase curta de impacto
  (ex.: “RAG死了？”, “不用Embedding”), um elemento visual de conflito
  (antes/depois, X vermelho, túmulo, placar de números) e contraste alto.
  Legível em miniatura de celular; título e capa se complementam, não se
  repetem palavra por palavra.
- **Primeiros 30 s pagam a manchete:** abrir mostrando o fato por trás do
  título (o número, o teste, a comparação) antes de explicar o mecanismo.
- **Fechamento honesto:** dizer onde a tecnologia nova perde, o que custa
  e para quem não serve — é o que separa o canal de clickbait vazio e
  gera comentário de quem entende do assunto.

## 8. Pacote de publicação (Bilibili)

- **Título em chinês:** tensão/pergunta provocativa + objeto concreto,
  conforme a seção 7; sem clickbait que o vídeo não entrega.
- **Descrição:** 2–3 frases do que o vídeo mostra + capítulos com
  timestamps (longos) + link do sistema/projeto quando houver.
- **Tags:** 5–10, misturando tema amplo (人工智能, 科技) e específico
  (RAG, 向量数据库, AI Agent).
- **Categoria:** tecnologia/conhecimento conforme o formato.
- **Comentário fixado:** pergunta que convida danmaku e comentários com
  experiência própria do espectador.
- **Horário:** publicar e medir; ajustar pelo dado de retenção, não por
  achismo. Registrar data/hora no painel.

## 9. Aprovações (só da Karolaine)

Quatro travas, nesta ordem: **tema → roteiro → corte final → publicar**.
Nenhum episódio pula trava; publicação nunca é automática.

## 10. Medição e aprendizado

- Registrar por episódio: retenção por capítulo, danmaku, comentários,
  salvamentos, compartilhamentos, novos seguidores e qualquer retorno
  (charging, contato de marca).
- Revisão após cada publicação: o que reteve, onde caiu, o que muda no
  próximo roteiro. O spec só muda com evidência registrada aqui.

## 11. Monetização — expectativa honesta

- Vídeo curto isolado não monetiza; ele testa formato e alimenta a série.
- Receita esperada, em ordem: marcas de tecnologia (formato sistema
  real), incentivo por visualização com base construída, cobrança de fãs.
- Nenhum episódio é produzido prometendo receita; o score de
  monetização do painel é estimativa com evidência, não garantia.

## Histórico de versões

- 1.0 (14/12/2026): primeira versão, a partir do piloto NEURAL LAB
  (80 s, QA verde) e do mapeamento do Bilibili de 14/12/2026.
- 1.1 (18/12/2026): seção 7 — abordagem de títulos e capas mais atrativos
  e um pouco sensacionalistas (padrão “RAG这次真死了？”), com
  sensacionalismo responsável: tensão na embalagem, fato conferido no
  vídeo, fechamento honesto. Pedido da Karolaine ao planejar o episódio
  sobre SAG2 e o fim do RAG.
- 1.2 (18/12/2026): formato 2.4 — vídeo de apresentação do canal
  (60–90 s) fixado no perfil, com promessa diária e chamada para seguir
  e ativar notificações. Pedido da Karolaine no mesmo dia.
