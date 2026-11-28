# Roadmap executável

## Sprint 0 — Fundação (próxima etapa)
- [x] F0-01 Aprovar stack e ADRs de arquitetura e isolamento.
- [x] F0-02 Inicializar Git, workspace web/API e CI (lint, typecheck, testes).
- [x] F0-03 Configurar PostgreSQL local e migrações; documentar ambiente.
- [x] F0-04 Implementar identidade, tenant, membership e escopo autorizado.
- [x] F0-05 Implementar provisionamento de organização, empresa e estabelecimento.
- [x] F0-06 Implementar perfil empresarial temporal e catálogo inicial MEI.
- [x] F0-07 Implementar catálogo de capacidades e autorização no backend.
- [x] F0-08 Testar isolamento cross-tenant, rollback e vigências.
- [x] F0-09 Criar shell web mobile-first e onboarding.

Gate: aplicação inicial executável localmente, migrações reproduzíveis, onboarding e testes de isolamento aprovados.

## Sprint 1 — Financeiro
Contas, categorias, lançamentos, baixas, fluxo de caixa e dashboard. Gate: reconciliar saldos com cenários automatizados.
- [x] FIN-01 Contas e categorias por empresa com arquivamento e isolamento.
- [x] FIN-02 Receitas e despesas com decimal exato, data e correções rastreáveis.
- [x] FIN-03 Contas a pagar e receber com baixa parcial/total e idempotência.
- [x] FIN-04 Fluxo de caixa por período (saldo inicial + entradas liquidadas - saídas liquidadas).
- [x] FIN-05 Resultado gerencial por competência, separado do fluxo de caixa.

## Sprint 2 — Fiscal MEI
Receita bruta, regras de limite, obrigações e relatórios. Gate: regras verificadas e testes de vigência.
- [x] FIS-01 Consolidação de receita bruta por período a partir de registros fiscais elegíveis.
- [x] FIS-02 Regras de limite MEI com fonte, vigência e alertas.
- [x] FIS-03 Acompanhamento de obrigações MEI (DAS e apoio à declaração anual).

## Sprint 3 — SaaS e mobile
Assinaturas, aplicativo Flutter auxiliar, monitoramento e preparação de produção. Gate: direitos de acesso testados, recuperação de backup validada e fluxos móveis aceitos.
- [x] SAAS-01 Assinaturas por tenant com capacidades contratadas e cancelamento com revogação de acesso.
- [x] SAAS-02 Fluxo Flutter auxiliar integrado à API autenticada.
- [x] SAAS-03 Observabilidade e runbook de recuperação/backup validados.

## Futuro
ME/EPP, outros regimes e módulos corporativos conforme validação comercial. Nenhuma data ou esforço foi estimado ainda.
