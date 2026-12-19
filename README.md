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
