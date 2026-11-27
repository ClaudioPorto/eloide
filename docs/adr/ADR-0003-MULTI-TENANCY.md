# ADR-0003 — Isolamento multi-tenant
Status: proposto

Decisão proposta: banco compartilhado com tenant_id, escopo validado no servidor, chaves compostas e RLS. Tenant distinto de empresa. Alternativas: schema ou banco por tenant. Risco: vazamento por contexto incorreto ou bypass de RLS. Mitigar com papéis restritos, contexto por transação e testes de integração negativos. Não liberar produção sem esses testes.
