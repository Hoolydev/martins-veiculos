# Martins Veículos Contratos

MVP web para gestão de clientes, veículos vendidos na promissória, contratos digitais, parcelas, contratos físicos escaneados e notificações de vencimento via WhatsApp usando Uazapi.

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- Supabase Auth, Database e Storage
- PWA com manifest e service worker
- Vercel Cron para notificação diária

## Rodar localmente

Requisito: Node.js 20.9 ou superior.

1. Instale as dependências:

```bash
npm install
```

2. Crie `.env.local` com base no `.env.example`:

```bash
cp .env.example .env.local
```

3. No Supabase, execute o SQL em `supabase/schema.sql`.

4. Crie um usuário em Supabase Auth.

5. Rode o app:

```bash
npm run dev
```

Abra `http://localhost:3000`.

## Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=
UAZAPI_BASE_URL=
UAZAPI_TOKEN=
OWNER_WHATSAPP_NUMBER=
```

`SUPABASE_SERVICE_ROLE_KEY` é usado somente pela rota server-side do cron. Nunca exponha essa chave no navegador.

## Supabase

O schema cria:

- `customers`
- `vehicles`
- `contracts`
- `contract_templates`
- `installments`
- `scanned_contracts`
- `notification_logs`
- `app_settings`

Também cria o bucket privado `scanned-contracts` no Supabase Storage e políticas RLS para usuários autenticados.

## Fluxo principal

1. Faça login.
2. Cadastre um cliente em `/clientes/novo`.
3. Cadastre o veículo vendido em `/veiculos/novo`.
4. Crie o contrato em `/contratos/novo`.
5. O sistema renderiza o contrato e gera as parcelas automaticamente.
6. Visualize, imprima ou gere PDF na página do contrato.
7. Acompanhe vencimentos no dashboard.
8. Suba contratos antigos em `/contratos-escaneados/novo`.

## Modelo de contrato

A tela `/modelo-contrato` permite editar o texto do contrato, inserir variáveis, salvar, restaurar o padrão e pré-visualizar com dados reais.

Importante: o modelo inicial é apenas um template operacional e deve ser revisado por um advogado antes do uso oficial.

## Notificações via Uazapi

A rota diária fica em:

```text
/api/cron/daily-notifications
```

O `vercel.json` já configura o cron para rodar todos os dias às 11:00 UTC. Com `CRON_SECRET` configurado na Vercel, a Vercel envia o header `Authorization: Bearer <CRON_SECRET>`.

A rotina envia alertas para:

- parcelas vencendo amanhã
- parcelas vencendo hoje
- parcelas vencidas

A tabela `notification_logs` evita envio duplicado do mesmo tipo para a mesma parcela no mesmo dia.

## Deploy na Vercel

1. Envie o projeto para um repositório Git.
2. Importe o projeto na Vercel.
3. Configure as variáveis de ambiente.
4. Faça o deploy.
5. Confirme se o cron apareceu em Project Settings > Cron Jobs.

## Observações do MVP

- O upload de contrato escaneado aceita PDF e imagem.
- No celular, o input usa `capture="environment"` para abrir a câmera traseira quando o navegador suporta.
- O OCR está preparado no schema pelo campo `ocr_text`, mas não é obrigatório no MVP.
- Os arquivos ficam em bucket privado e são visualizados com URL assinada temporária.
