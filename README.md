# Eloide ERP — Fundação

Pacote inicial de especificação, não uma aplicação executável. Comece por `docs/PRINCIPLES.md`, `docs/PRD.md` e `docs/ROADMAP.md`. Os arquivos AGENTS.md e CLAUDE.md orientam agentes de código.

## Estado
- Diretriz aprovada: arquitetura extensível a grandes empresas, implementação inicial MEI.
- Stack aprovada: Next.js, NestJS, PostgreSQL, Prisma e monólito modular.
- F0-01 concluída: arquitetura e isolamento aprovados.
- F0-02 concluída: workspace web/API, scripts npm e CI inicial configurados.
- A infraestrutura PostgreSQL local está pronta; nenhuma integração fiscal ou aplicação funcional de domínio foi implementada.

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
