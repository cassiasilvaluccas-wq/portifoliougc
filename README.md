# Automação de comentários do Instagram

Responde automaticamente no direct quem comentar palavras-chave (`enviar`, `envia`,
`me envia`) em um reel específico. Se o direct da pessoa estiver fechado, comenta
publicamente pedindo para ela mandar uma mensagem primeiro e, assim que ela mandar,
envia o link automaticamente.

Reel alvo neste projeto: https://www.instagram.com/reel/DbHAXPnhwaU/

## Como funciona

1. A Meta envia um webhook toda vez que alguém comenta no reel.
2. O servidor verifica se o comentário é no reel certo e contém uma das palavras-chave.
3. Ele tenta um **private reply** (recurso oficial do Instagram para responder um
   comentário diretamente no direct de quem comentou).
4. Se o private reply falhar (DM fechado, ou fora da janela de 7 dias), ele:
   - responde publicamente ao comentário pedindo para a pessoa mandar um "oi" no direct;
   - guarda o ID da pessoa como "pendente".
5. Quando essa pessoa manda qualquer mensagem no direct, outro webhook chega e o
   servidor envia a mensagem com o link automaticamente.

## Pré-requisitos

- Conta do Instagram **Business/Creator** conectada a uma Página do Facebook.
- App no [Meta for Developers](https://developers.facebook.com/) com o produto
  **Webhooks** e permissões `instagram_manage_comments` e `instagram_manage_messages`
  aprovadas (você indicou que já tem isso configurado).
- Node.js 18+.

## 1. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Preencha no `.env`:

- `VERIFY_TOKEN`: qualquer string que você inventar (vai usar o mesmo valor no passo 4).
- `APP_SECRET`: em Meta App Dashboard → Configurações → Básico → Chave Secreta do App.
- `PAGE_ACCESS_TOKEN`: token de acesso da Página/conta Instagram com os escopos citados
  acima (gere um token de longa duração para não expirar em ~1h).
- `TARGET_MEDIA_ID`: **não é o shortcode da URL**. Para pegar o `media_id` numérico
  real do reel, rode:

  ```bash
  curl -s "https://graph.facebook.com/v21.0/instagram_oembed?url=https://www.instagram.com/reel/DbHAXPnhwaU/&access_token=SEU_PAGE_ACCESS_TOKEN" | jq .media_id
  ```

  Copie o valor retornado para `TARGET_MEDIA_ID`.
- `REPLY_MESSAGE` e `FALLBACK_COMMENT_REPLY` já vêm preenchidos com o texto que você
  passou — edite à vontade.

## 2. Rodar localmente (opcional, para testar com ngrok)

```bash
npm install
npm run dev
```

Exponha a porta local com `ngrok http 3000` e use a URL do ngrok no passo 4.

## 3. Deploy (Render)

1. Suba este repositório no GitHub (já está pronto para isso).
2. Em [render.com](https://render.com), crie um **Web Service** apontando para o repo.
3. Build command: `npm install` — Start command: `npm start`.
4. Escolha um plano pago básico (o free tier "dorme" e perde webhooks em tempo real).
5. Adicione todas as variáveis do `.env` em Render → Environment.
6. Após o deploy, sua URL de webhook será `https://SEU-APP.onrender.com/webhook`.

## 4. Configurar o webhook no Meta App Dashboard

1. Vá em **Webhooks** → objeto **Instagram**.
2. Callback URL: `https://SEU-APP.onrender.com/webhook`.
3. Verify Token: o mesmo valor de `VERIFY_TOKEN` no `.env`.
4. Inscreva-se nos campos **comments** e **messages** (messaging).
5. Garanta que a Página/conta Instagram está inscrita no App (Webhooks → Page
   Subscriptions → sua Página → campos `comments` e `messages`).

## 5. Testar

Comente no reel com uma das palavras-chave usando uma conta de teste. Acompanhe os
logs do Render — deve aparecer `[comments] private reply enviada para @...` ou, se o
DM estiver fechado, o log de fallback seguido do comentário público automático.

## Limitações e regras da Meta (importante)

- **Private reply** só funciona até **7 dias** após o comentário e **uma única vez
  por comentário**.
- Depois que alguém manda mensagem para você, você tem uma **janela de 24h** para
  responder livremente (o fallback já responde na hora, então isso não é problema
  no fluxo normal).
- A conta e o App precisam estar aprovados pela Meta para uso em produção (fora da
  lista de testers) — como você já configurou isso, deve funcionar direto.
- Evite editar `KEYWORDS` para termos muito genéricos: a Meta pode marcar como spam
  contas que respondem automaticamente em volume alto e fora de contexto.
- `data/pending.json` guarda localmente quem está aguardando a mensagem inicial;
  ele não é versionado (está no `.gitignore`).

## Estrutura do projeto

```
src/
  server.js           # servidor Express + verificação de assinatura do webhook
  webhookHandlers.js   # roteia eventos de comentário e de mensagem
  instagram.js         # chamadas à Graph API (private reply, mensagem, reply público)
  keywords.js           # normalização de texto e checagem das palavras-chave
  store.js               # persistência simples de quem está "pendente"
  config.js               # leitura das variáveis de ambiente
```
