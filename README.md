# MIAU

Site da MIAU e a Forja, o painel de produção de vídeo. As chaves ficam só no servidor, no arquivo `.env.forja`.

## No PC

```bash
npm install
npm run forja
npm run dev
```

A Forja escuta em `http://127.0.0.1:8791`. O Vite encaminha `/forja-api` para esse servidor.

Copie `.env.forja.example` para `.env.forja` e preencha os valores reais.

## Conversas e Muse

Em **Conversas**, na Forja, conecte o Muse e os outros agentes pela URL e pela chave. A chave fica no servidor. A mesma tela fala com um agente ou com todos, e a checagem pede a conferência do vídeo com o produto do link.

Cada URL vira um chat. Um segundo Muse, com outro endereço, não substitui o primeiro.

## App de celular

O app fica em `/app`. No celular, abra esse endereço e adicione à tela inicial.

Na mesma tela de chat cabem:

- vários chats do Muse
- vários perfis da Meta, com um perfil ativo
- outras IAs

Na aba **IAs**, conecte cada Muse ou outra IA com nome, URL e chave. Na aba **Meta**, cadastre cada perfil. Sem token, o perfil já entra no chat como contexto. Com token da Graph API no servidor, **Atualizar** tenta ler as mensagens daquele perfil.

As chaves ficam em `.forja-agents.json` e `.forja-meta.json` no servidor. Esses arquivos não entram no Git, e a tela não devolve chave nem token.

O detalhe de uso está na spec **App de celular**, dentro da Forja.

## Admin

O admin interno fica em `/admin`. A entrada usa o e-mail `miauautomacao@gmail.com`. No primeiro acesso ainda não há senha: depois de entrar, a tela pede para definir a senha. A senha fica só no servidor, no arquivo `.forja-admin.json`, fora do Git. Em **Planejamento de marca** está a apresentação da MIAU.

## Oracle Always Free

A conta gratuita já existe. Crie a instância assim:

1. Compute → Instances → Create instance.
2. Imagem: Canonical Ubuntu 24.04. Use a imagem completa, não a Minimal.
3. Shape: Ampere `VM.Standard.A1.Flex`, 2 OCPU e 12 GB. Confirme que aparece Always Free.
4. Rede: VCN com sub-rede pública e IPv4 público.
5. SSH: gere o par de chaves e baixe a chave privada. A Oracle não mostra essa chave de novo.
6. Na Security List da sub-rede pública, libere TCP 22, 80 e 443.

Quando a instância estiver `Running`, entre por SSH e rode:

```bash
sudo apt-get update
sudo apt-get install -y git
git clone https://github.com/miauautomacao/miau.git
cd miau
bash deploy/oracle/setup.sh
```

O script instala Node, Nginx e a Forja, publica o site na porta 80 e deixa a Forja só em `127.0.0.1:8791`.

Depois de criar a instância, coloque as chaves em `/opt/miau/.env.forja` e reinicie:

```bash
nano /opt/miau/.env.forja
sudo systemctl restart miau-forja
```

Não envie o `.env.forja` para o GitHub e não cole as chaves no chat.
