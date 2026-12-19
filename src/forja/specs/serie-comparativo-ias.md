# Série comparativo de IAs — duas playlists (mandarim + inglês)

Pedido da Karolaine em 18/12/2026 à noite: a partir de amanhã, publicar em
duas listas de reprodução, dois vídeos por dia — um normal (mandarim, como
os atuais) e outro em inglês — sobre as diferenças entre as IAs do mercado:
assistentes pessoais como Hermes, produtos Llama, AWS Bedrock, Google, Meta,
Alibaba e DeepSeek. No fim de cada episódio: métricas, valor dos tokens, se
o código/pesos são gratuitos e dá para rodar local, custo para hospedar e
recomendação de uso. Conteúdo bem elaborado.

## Conceito editorial

A armadilha do tema é comparar coisas de camadas diferentes como se fossem
a mesma coisa. O diferencial da série é exatamente ensinar as camadas:

1. **Assistente/agente** (produto que usa um modelo): Hermes Agent, Meta AI,
   Gemini app. Você conversa; ele decide ferramentas, memória e tarefas.
2. **Modelo** (os pesos): Llama (Meta), Qwen (Alibaba), DeepSeek, Gemini,
   Hermes (Nous, fine-tunes abertos). É o cérebro, sem produto em volta.
3. **Plataforma de hospedagem/API** (onde o modelo roda e como cobra):
   AWS Bedrock, Alibaba Model Studio, Google AI Studio/Vertex, API direta
   da DeepSeek, ou sua própria máquina (Ollama/llama.cpp/vLLM).

Pergunta-guia de todos os episódios: **"o que você está comprando de fato —
um assistente, um modelo ou um lugar para rodar?"** Cada episódio compara
dois ou três nomes da mesma camada, ou mostra o mesmo modelo em camadas
diferentes (ex.: Llama local vs Llama no Bedrock vs Meta AI).

## As duas playlists

- Mandarim: **AI横评：价格、本地运行与选型** (comparativo de IA: preço,
  rodar local e como escolher)
- Inglês: **AI Compared: Price, Local Runs & How to Choose**
- Mesmo roteiro, mesmas cenas e mesmos números; muda narração (Kokoro
  mandarim zf_xiaobei / Kokoro inglês), textos queimados, título, capa,
  descrição, tags e comentário fixado. Publicar os dois no mesmo dia,
  cada um na sua playlist, com link cruzado na descrição ("中文版/English
  version").
- Duração: ~5 min cada, formato atual. Episódio de abertura pode ir a
  6–7 min se o mapa das camadas pedir; os demais fecham em ~5.
- Criar as duas playlists (合集) no canal ao publicar o episódio 1 e
  adicionar cada vídeo novo à sua lista no mesmo ato da publicação.

## Scorecard fixo (fecha todo episódio, na tela)

Tabela única, sempre nas mesmas linhas, para o público aprender a ler:

| Critério | O que mostrar |
|---|---|
| Camada | assistente / modelo / plataforma |
| Preço por 1M tokens | entrada / saída / cache, com data e fonte na tela |
| Custo de uso real | 1.000 respostas de chatbot (≈1k entrada + 500 saída cada) |
| Pesos abertos? | sim/não + licença (Apache-2.0, MIT, Llama Community, fechado) |
| Roda local? | tamanho que cabe em 8/16/24 GB de VRAM, quantização Q4 |
| Custo de hospedar | nuvem por hora de GPU vs API por token; ponto de equilíbrio |
| Contexto | janela anunciada e o que ela custa na prática |
| Velocidade | tokens/s típicos quando houver fonte; senão, não inventar |
| Privacidade/dados | onde os dados vão; opção 100% local |
| Recomendação | para quem serve / para quem não serve, em uma frase |

Regras de honestidade da série:
- Preço sempre com data ("preço de lista em 19/12/2026") e fonte oficial
  conferida na manhã da produção; preço muda rápido (ex.: promoção do
  Gemini 3.8 Flash termina em 31/12/2026; DeepSeek cobra metade fora de
  pico). Nunca reusar preço de episódio anterior sem reconferir.
- Benchmark só com origem dita (fabricante, terceiro, nosso teste) e
  idioma do teste. Sem ranking inventado.
- "Grátis" separado em três coisas: pesos grátis, rodar grátis (sua
  máquina/energia) e API grátis (tier gratuito com limites).
- Custo de hospedar com fórmula aberta: GPU/hora ÷ tokens gerados por
  hora = custo por token; mostrar o volume em que hospedar vence a API.

## Números de partida (conferidos em 18/12/2026, reconferir na produção)

Preços de lista por 1M tokens (entrada/saída), fontes secundárias que
citam as páginas oficiais, datas entre 02–17/12/2026:

- DeepSeek V4 Pro: US$ 1,32 / 3,96 no pico; metade fora de pico
  (0,66 / 1,98). V4.1 Flash: 0,30 / 1,20 pico; 0,15 / 0,60 fora de pico.
  Cache de entrada quase grátis (0,044 / 0,006).
- Alibaba Qwen4-Max (Model Studio, Singapura): 1,50 / 4,50. Qwen3.8-Flash:
  0,15 / 0,47. Qwen pequeno 35B-A3B: 0,06 / 0,36. Preço varia por região.
- Google Gemini 4 Carbon 4,00 / 20,00; Neon 3,00 / 15,00; Hydrogen
  1,50 / 7,50; Gemini 3.8 Flash em promoção 0,75 / 3,75 até 31/12/2026,
  depois dobra. Cache implícito a 5% da entrada.
- AWS Bedrock: é prateleira, não modelo — Llama 4 Maverick 0,24 / 0,97;
  Llama 3.3 70B 0,72 / 0,72; Nova Micro 0,035 / 0,14; Ergo 1,00 / 3,00;
  Claude de topo 8,00 / 40,00 (global; endpoint regional +10%).
- Hermes Agent (Nous): open source MIT, roda local sem conta nem chave;
  8 GB de GPU roda os modelos pequenos do catálogo, 16 GB+ roda 27–35B
  com qualidade; contexto mínimo de 64K para agente. Custo = hardware +
  energia. Modelos Hermes: fine-tunes abertos (14B Apache-2.0 sobre
  Qwen; 70B/405B sob licença Llama).
- Llama (Meta): pesos abertos sob Llama Community License (não é
  Apache/MIT; uso comercial com condições). Local: 8B Q4 cabe em ~6–8 GB;
  70B Q4 pede ~48 GB. No Bedrock vira API paga por token; no Meta AI vira
  assistente de consumo.

Leitura que o episódio 1 entrega: flagship chinês (DeepSeek/Qwen) custa
uma fração do flagship americano (Gemini 4 Carbon / Claude no Bedrock);
modelo pequeno chinês e Nova Micro são quase de graça por token; e rodar
local troca custo por token por custo de hardware — só vence em volume
alto ou quando privacidade manda.

## Arco da série (8 episódios, um por dia nas duas línguas)

1. **O mapa: assistente, modelo ou plataforma?** (abertura)
   Hermes, Meta AI e Gemini app vs Llama/Qwen/DeepSeek vs Bedrock/Model
   Studio/local. Scorecard apresentado. É o episódio de amanhã.
2. **DeepSeek vs Qwen**: os dois chineses, preço pico/fora de pico,
   cache, pesos abertos e o que roda em casa.
3. **Llama em três lugares**: local no seu PC, API no Bedrock, assistente
   no Meta AI — mesmo cérebro, três contas diferentes.
4. **Hermes: o assistente que mora no seu computador**: agente MIT,
   memória, ferramentas, modelo local ou nuvem, custo zero por token.
5. **Google Gemini: app, API e Vertex**: tier grátis, promoção que acaba
   em 31/12, cache implícito, multimodal.
6. **AWS Bedrock: a prateleira**: por que empresas pagam +10% regional,
   governança, e quando a prateleira sai mais cara que o direto.
7. **Rodar local de verdade**: VRAM por tamanho, quantização, tokens/s,
   energia, e o ponto de equilíbrio contra API (conta aberta na tela).
8. **Veredito por perfil**: estudante, criador, dev solo, empresa com
   dado sensível, produto em escala — recomendação final da temporada e
   pergunta para a próxima.

Depois do arco: episódios avulsos quando um lançamento mudar preço ou
liderança, sempre no mesmo scorecard.

## Episódio 1 (amanhã, 19/12/2026) — estrutura ~5–6 min

Títulos candidatos (seção 7 do spec, sensacionalismo responsável):
- ZH 1: **AI到底买什么？助手、模型、平台一次讲清** (o que você compra
  afinal? assistente, modelo e plataforma de uma vez)
- ZH 2: **DeepSeek便宜10倍？先分清你在买什么** (DeepSeek 10x mais barato?
  primeiro entenda o que está comprando)
- EN 1: **Assistant, Model or Platform? What You're Really Paying For**
- EN 2: **10x Cheaper AI? First, Know What You're Buying**
Capas: três caixas empilhadas (助手/模型/平台 · ASSISTANT/MODEL/PLATFORM)
com etiquetas de preço; ou placar de preço flagship US$ 4–8 vs US$ 1,32.

Beats:
- 00:00 Gancho: "o mesmo Llama pode custar zero, centavos ou virar
  assinatura — depende da camada".
- 00:40 As três camadas com os nomes que o público conhece em cada uma.
- 01:40 Assistentes: Hermes (local, MIT), Meta AI, Gemini app — o que
  cada um decide por você.
- 02:30 Modelos: Llama, Qwen, DeepSeek, Gemini — pesos, licença, tamanho.
- 03:20 Plataformas e preço: Bedrock, Model Studio, API direta, sua
  máquina; tabela de preços com data.
- 04:20 Scorecard completo na tela + custo de 1.000 respostas.
- 05:00 Recomendação por perfil em 20 segundos + pergunta: "você pagaria
  por token ou rodaria em casa?" / "Pay per token, or run it at home?"

## Produção bilíngue (reaproveita a forja atual)

- Um roteiro-mestre em português (revisão dela), duas narrações:
  mandarim zf_xiaobei 0,95 e inglês Kokoro (voz a escolher no episódio 1
  e fixar como padrão da playlist EN).
- Cenas determinísticas compartilhadas; só textos queimados, título e
  capa mudam de idioma. Render das duas versões na mesma rodada.
- Legenda SRT nas duas línguas; descrição com capítulos, fontes e link
  para a outra versão; tags ZH e EN separadas.
- QA igual ao spec + conferência de preços na manhã da produção contra
  as páginas oficiais, com data na tela.
- Aprovação dela: plano da série → corte dos dois vídeos → publicar os
  dois e adicionar às playlists.

## Fila e rotina

- Amanhã (19/12) a rodada das 8h30 produziria "por que a demo funciona e
  o produto quebra". Proposta: episódio 1 da série entra amanhã nas duas
  línguas e o episódio da demo vai para depois do arco ou intercala como
  episódio avulso — decisão dela ao aprovar este plano.
- Rotina passa a dois vídeos/dia (ZH + EN do mesmo episódio) enquanto o
  arco durar; métricas das duas playlists comparadas no retorno matinal
  (qual língua retém mais, danmaku/comentários por versão).
- Comentários genuínos diários seguem como estão (3–5, aprovação dela).
