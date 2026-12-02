# QI Inovation

Plataforma de teste de QI online com pagamento via PIX (Mercado Pago).

**Site:** https://www.qiinovation.com.br

---

## Tecnologias

| Tecnologia | Uso |
|------------|-----|
| Next.js 15 | Framework (App Router) |
| TypeScript | Linguagem |
| Tailwind CSS | Estilização |
| PostgreSQL 17 | Banco de dados (driver `postgres`) |
| Mercado Pago | Pagamento PIX |
| Resend | Envio de emails |
| Coolify (Docker Compose) | Deploy |

---

## Estrutura do Projeto

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── quiz/page.tsx               # Página do quiz (35 questões)
│   ├── pagar/page.tsx              # Formulário + pagamento PIX
│   ├── resultado/[quizId]/         # Resultado do quiz (após pagamento)
│   ├── contato/                    # Formulário de contato
│   ├── termos/                     # Termos de uso
│   ├── privacidade/                # Política de privacidade
│   ├── admin/                      # Painel administrativo
│   ├── meus-resultados/            # Área do usuário
│   └── api/
│       ├── generate-pix/           # Gera QR Code PIX
│       ├── check-payment/          # Verifica pagamento (polling)
│       ├── check-payment-status/   # Verifica status no banco
│       ├── webhook/mercadopago/    # Webhook do Mercado Pago
│       ├── save-result/            # Salva resultado do quiz
│       ├── update-status/          # Atualiza status para PAGO
│       ├── get-single-result/      # Busca resultado por ID
│       ├── get-my-results/         # Busca resultados do usuário
│       ├── contact/                # Envia email de contato
│       ├── og-image/               # Gera imagem para compartilhamento
│       └── admin/                  # APIs do painel admin
├── components/
│   ├── QuestionCard.tsx            # Card de pergunta
│   ├── PixCheckout.tsx             # Componente de pagamento PIX
│   ├── RadarChart.tsx              # Gráfico radar (teia de aranha)
│   ├── GaugeResult.tsx             # Medidor de QI
│   ├── ProgressBar.tsx             # Barra de progresso
│   ├── TimerBadge.tsx              # Cronômetro
│   └── QuestionReview.tsx          # Revisão de respostas
├── emails/
│   ├── ResultadoEmail.tsx          # Template: resultado do quiz
│   └── AcessoResultadosEmail.tsx   # Template: acesso aos resultados
└── lib/
    ├── quiz-data.ts                # Questões e cálculo de QI
    ├── types.ts                    # Tipos TypeScript
    ├── rate-limiter.ts             # Rate limiting
    ├── db.ts                       # Conexão com o PostgreSQL (servidor)
    ├── email.ts                    # Cliente do Resend
    └── logger.ts                   # Logs de eventos (tabela logs)
```

---

## Fluxo do Usuário

```
1. Landing Page (/)
   ↓
2. Quiz (/quiz) - 35 questões em 7 categorias, 5 min por bloco
   ↓
3. Pagamento (/pagar) - Formulário de cadastro + PIX
   ↓
4. Resultado (/resultado/[id]) - QI + gráfico radar + compartilhamento
```

---

## Categorias do Quiz

| Categoria | Questões | Descrição |
|-----------|----------|-----------|
| Raciocínio Lógico | 5 | Silogismos e dedução |
| Padrões Visuais | 5 | Sequências visuais |
| Sequências Numéricas | 5 | Padrões matemáticos |
| Vocabulário | 5 | Sinônimos e analogias |
| Analogias | 5 | Relações entre conceitos |
| Memória Curta | 5 | Memorização rápida |
| Atenção/Cálculo | 5 | Cálculos e atenção |

**Total:** 35 questões

---

## Cálculo do QI

Cada questão tem uma dificuldade (1 a 4). O QI é calculado com pontuação ponderada:

```
MAX_WEIGHTED_SCORE = 82 (soma das dificuldades de todas as questões)

qiScore = 55 + 90 × (weightedScore / MAX_WEIGHTED_SCORE)^1.5
```

| Acertos | QI Aproximado |
|---------|---------------|
| 0 | 55 |
| 17-18 | 100 |
| 35 (todos) | 145 |

---

## Variáveis de Ambiente

Copie `.env.example` para `.env.local` e preencha:

| Variável | Para quê |
|---|---|
| `DATABASE_URL` | conexão com o Postgres (em produção o compose monta sozinho) |
| `MERCADO_PAGO_ACCESS_TOKEN` | API do Mercado Pago |
| `MERCADO_PAGO_WEBHOOK_SECRET` | valida a assinatura do webhook |
| `RESEND_API_KEY` | envio de e-mails |
| `ADMIN_PASSWORD` | senha do `/admin` |
| `JWT_SECRET` | assina sessões do admin, do quiz e links de acesso. Gere com `openssl rand -base64 48` |
| `NEXT_PUBLIC_BASE_URL` | URL pública do site (links de e-mail e compartilhamento). **Gravada no build** |
| `NEXT_PUBLIC_APP_PRICE` | preço padrão exibido se a config não carregar. **Gravada no build** |

---

## Banco de Dados (PostgreSQL)

O schema fica em [`sql/schema.sql`](sql/schema.sql) e é aplicado a cada inicialização do container (`scripts/migrate.mjs`, idempotente). Tabelas: `results`, `config` (linha única, id = 1) e `logs`.

### Tabela: results

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | uuid | ID único (auto) |
| quiz_id | text | ID do quiz (UUID) |
| user_info | jsonb | {name, surname, email, phone} |
| score_raw | integer | Pontuação ponderada |
| qi_estimated | integer | QI calculado |
| category_scores | jsonb | Scores por categoria (%) |
| question_ids | text[] | IDs das questões respondidas |
| answers | integer[] | Índices das respostas |
| price | numeric | Valor pago |
| status | text | PENDENTE / PAGO |
| payment_id | text | ID do pagamento (Mercado Pago) |
| created_at | timestamp | Data de criação |

---

## Webhook do Mercado Pago

Recebe notificações de pagamento confirmado:

1. Valida assinatura HMAC-SHA256 (timing-safe)
2. Busca detalhes do pagamento na API do MP
3. Atualiza status para "PAGO" no banco
4. Envia email com link do resultado

**URL:** `https://www.qiinovation.com.br/api/webhook/mercadopago`

---

## Segurança

| Proteção | Status |
|----------|--------|
| SQL Injection | Protegido (queries parametrizadas do driver `postgres`) |
| XSS | Protegido (React JSX auto-escape) |
| CSRF | JWT HttpOnly cookies (admin) |
| Rate Limiting | Implementado nas APIs críticas |
| Webhook | HMAC-SHA256 + timing-safe comparison |
| Headers | X-Frame-Options, X-Content-Type-Options, Referrer-Policy |

---

## Scripts

```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Produção
npm start

# Lint
npm run lint
```

---

## Design

### Paleta de Cores

| Cor | Hex | Uso |
|-----|-----|-----|
| Roxo (Primary) | #6C5CE7 | Botões, destaques, gradientes |
| Verde-água (Accent) | #00D1B2 | Destaques, gradientes, ícones |
| Azul escuro (Background) | #0F1222 | Fundo principal |
| Cinza claro | #AAB2C8 | Textos secundários |
| Branco | #FFFFFF | Textos principais |

### Gradiente Principal

```css
background: linear-gradient(to right, #6C5CE7, #00D1B2);
```

### Fontes

- **Títulos:** Poppins (Google Fonts)
- **Corpo:** Inter (Google Fonts)

### Elementos do Resultado

- Gauge/Velocímetro mostrando o QI (escala 55-145)
- Gráfico Radar com as 7 categorias
- Percentil (ex: "Você está entre os 15% mais inteligentes")

---

## Desenvolvimento local

```bash
docker run -d --name qi_db_dev -e POSTGRES_USER=qi -e POSTGRES_PASSWORD=qi -e POSTGRES_DB=qi_inovation -p 5434:5432 postgres:17-alpine
cp .env.example .env.local   # e preencha as chaves
DATABASE_URL=postgres://qi:qi@localhost:5434/qi_inovation node scripts/migrate.mjs
npm run dev
```

---

## Deploy (Coolify)

Build pack **Docker Compose**, usando o `docker-compose.yml` da raiz. Ele sobe o `app` (Next.js standalone, porta 3000) e o `db` (Postgres 17, volume `qi_db`).

Variáveis no painel do Coolify:

| Variável | Observação |
|---|---|
| `POSTGRES_PASSWORD` | senha do banco. Não cadastre `DATABASE_URL`, o compose monta |
| `JWT_SECRET`, `ADMIN_PASSWORD` | ver tabela acima |
| `MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_WEBHOOK_SECRET` | |
| `RESEND_API_KEY` | |
| `NEXT_PUBLIC_BASE_URL` | `https://www.qiinovation.com.br`. Marque como **Build Variable** |
| `NEXT_PUBLIC_APP_PRICE` | opcional (padrão 2). Marque como **Build Variable** |

- Domínio do serviço `app`: `https://www.qiinovation.com.br:3000` (a porta é a do container; o Traefik serve em 443).
- O container aplica o schema ao iniciar e tem healthcheck em `/api/saude` (testa o banco).
- **Rode uma réplica só.** O rate limit fica em memória; duas réplicas dividiriam os contadores.
- **Não publique a porta 3000** direto na internet. O IP do cliente vem dos headers `X-Forwarded-For`/`X-Real-IP` do Traefik; sem o proxy na frente, alguém forja o IP e fura o rate limit.
- Webhook no Mercado Pago: `https://www.qiinovation.com.br/api/webhook/mercadopago`.

---

## Arquivos Públicos

| Arquivo | Função |
|---------|--------|
| robots.txt | Configuração para crawlers de busca |
| sitemap.xml | Mapa do site para SEO |

---

## Contato

- **Site:** https://www.qiinovation.com.br
- **Email:** contato@qiinovation.com.br


Descrição do Site: QI Inovation

  O que o site faz

  Teste de QI online com 35 questões divididas em 7 categorias cognitivas (Raciocínio Lógico, Padrões Visuais, Sequências Numéricas, Vocabulário, Analogias, Memória e Atenção). O usuário responde as questões com tempo limitado, paga via PIX e recebe seu resultado com pontuação de QI, percentil e análise por categoria.

  Paleta de Cores
  ┌──────────────────────────┬─────────┬───────────────────────────────┐
  │           Cor            │   Hex   │              Uso              │
  ├──────────────────────────┼─────────┼───────────────────────────────┤
  │ Roxo (Primary)           │ #6C5CE7 │ Botões, destaques, gradientes │
  ├──────────────────────────┼─────────┼───────────────────────────────┤
  │ Verde-água (Accent)      │ #00D1B2 │ Destaques, gradientes, ícones │
  ├──────────────────────────┼─────────┼───────────────────────────────┤
  │ Azul escuro (Background) │ #0F1222 │ Fundo principal               │
  ├──────────────────────────┼─────────┼───────────────────────────────┤
  │ Cinza claro              │ #AAB2C8 │ Textos secundários            │
  ├──────────────────────────┼─────────┼───────────────────────────────┤
  │ Branco                   │ #FFFFFF │ Textos principais             │
  └──────────────────────────┴─────────┴───────────────────────────────┘
  Gradiente Principal

  background: linear-gradient(to right, #6C5CE7, #00D1B2);

  Fontes

  - Títulos: Poppins (Google Fonts)
  - Corpo: Inter (Google Fonts)

  Elementos visuais do resultado

  - Gauge/Velocímetro mostrando o QI (escala 55-145)
  - Gráfico Radar com as 7 categorias
  - Percentil (ex: "Você está entre os 15% mais inteligentes")

  Exemplo de dados para compartilhamento

  Título: "Meu resultado no Teste de QI"
  QI: 127
  Percentil: Top 15%
  URL: qiinovation.com.br/resultado/[id]

  Tom da marca

  Moderno, científico, confiável, com visual premium/dark mode.