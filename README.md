# Eloide ERP

Plataforma MEI em evolução incremental, com API NestJS + Prisma/PostgreSQL e web Next.js mobile-first. Comece por `docs/PRINCIPLES.md`, `docs/PRD.md` e `docs/ROADMAP.md`.

## Estado
- Sprint 0 concluída: fundação de identidade, tenant, escopo e onboarding.
- Sprint 1 concluída: financeiro (contas, categorias, lançamentos, obrigações, fluxo de caixa e resultado).
- Sprint 2 concluída: fiscal MEI (receita bruta, limite com alertas, DAS/declaração anual).
- Sprint 3 concluída: assinaturas/capacidades, API auxiliar para mobile e operação com health + backup/restore.
- Ambiente Docker externo ativo (web, API e PostgreSQL com healthchecks).

## Desenvolvimento local

1. Copie os ambientes:

   ```bash
   cp .env.example .env
   cp apps/api/.env.example apps/api/.env
   ```

2. Inicie PostgreSQL via Docker:

   ```bash
   npm run db:up
   ```

3. Gere o cliente e aplique as migrações:

   ```bash
   npm run db:generate
   npm run db:migrate:deploy
   ```

Comandos disponíveis:

- `npm run db:status`: verifica o estado das migrações.
- `npm run db:migrate`: cria/aplica uma nova migration em desenvolvimento.
- `npm run db:down`: mantém os dados e encerra o container.
- `npm run db:reset`: remove o container e o volume PostgreSQL. Operação destrutiva.

Requisitos: Docker Engine e Docker Compose.

## Ambiente Docker para teste externo

Construa e mantenha API, web e PostgreSQL ativos:

```bash
npm run docker:up
```

- Web: `http://<IP-DA-MAQUINA>:3000`
- API: `http://<IP-DA-MAQUINA>:3001`
- Liveness API: `http://<IP-DA-MAQUINA>:3001/healthz`
- Readiness API (inclui teste de banco): `http://<IP-DA-MAQUINA>:3001/readyz`
- Os dados PostgreSQL ficam no volume `eloide_postgres_data`.
- Logs: `npm run docker:logs`
- Parar: `npm run docker:down`
- Reset destrutivo dos dados: `npm run docker:reset`

Para produção de teste compartilhado, defina `JWT_SECRET`, `WEB_ORIGIN` e `NEXT_PUBLIC_API_URL` em `.env`.

## Operação — backup e recuperação (PostgreSQL)

Criar backup SQL do banco em execução no Docker:

```bash
npm run ops:backup:create
```

O comando retorna o caminho do arquivo em `backups/`.

Validar recuperação restaurando em um banco temporário dentro do container:

```bash
npm run ops:backup:verify-restore -- backups/eloide-<timestamp>.sql
```

Esse teste confirma que o backup pode ser restaurado sem alterar o banco principal.

## API auxiliar para Flutter (MOB-01)

Fluxos móveis iniciais via API autenticada (Bearer + `X-Tenant-Id`):

- `GET /mobile/companies/:companyId/summary?from=YYYY-MM-DD&to=YYYY-MM-DD`
  - Retorna resumo de caixa no período, contagem de obrigações abertas e lançamentos recentes.
- `POST /mobile/companies/:companyId/quick-entry`
  - Cria lançamento rápido financeiro com os mesmos controles de escopo/capacidade do backend.
