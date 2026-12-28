# App de celular da MIAU

O app fica em `/app`. No celular, abra esse endereço e adicione à tela inicial. Ele junta, na mesma tela de chat, vários Muse, vários perfis da Meta e outras IAs.

## O que a tela de chat faz

- Cada URL do Muse vira um chat separado. Dois Muse com endereços diferentes não se sobrescrevem.
- Os perfis da Meta aparecem como chips. Um perfil fica ativo e entra no contexto da conversa com o Muse e com as outras IAs.
- Outras IAs, como Hermes, OpenClaw ou qualquer agente com URL e chave, entram na mesma tela.
- Dá para abrir até quatro conversas ao mesmo tempo e mandar a mesma mensagem para os chats abertos.
- A checagem pede ao agente para conferir o pedido sem publicar.

## Como conectar

1. Suba a Forja e o site.
2. Abra `/app`.
3. Na aba **IAs**, escolha Muse ou Outra IA, informe nome, URL e chave.
4. Na aba **Meta**, cadastre cada perfil com nome, rede e usuário. O token é opcional no começo.
5. Na aba **Chats**, toque nos chips para abrir as conversas juntas.

A chave da IA e o token da Meta ficam no servidor, nos arquivos `.forja-agents.json` e `.forja-meta.json`. Esses arquivos não entram no Git. A tela nunca devolve a chave nem o token.

## Perfis da Meta

Redes aceitas: Instagram, Facebook, WhatsApp e Threads.

Sem token, o perfil já aparece no chat e pode ser o perfil ativo. Com token da Graph API no servidor, o botão **Atualizar** tenta ler as conversas daquele perfil. Se a Meta recusar, o app mostra o erro e não publica nada.

Cada pessoa conecta os próprios perfis. Os perfis de uma operação não viram padrão do produto.

## Conversas na Forja

A Forja também tem **Conversas**. Lá a mesma chave fica no servidor, e a mensagem pode ir para um agente ou para todos. O app de celular é o lugar principal para vários Muse e vários perfis da Meta.

## Segredos

- Não cole chave, token ou senha no chat.
- Não envie `.env.forja`, `.forja-agents.json` nem `.forja-meta.json` para o GitHub.
- Publicação continua travada na aprovação.
