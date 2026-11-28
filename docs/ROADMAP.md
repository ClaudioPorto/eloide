# Roadmap executável

## Estado atual

As fundações, o MVP financeiro/fiscal, o SaaS básico e o shell administrativo já estão implementados. O roadmap abaixo organiza a conclusão do sistema web para uso operacional completo do MEI.

## Sprint 0 — Fundação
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

## Sprint 4 — Sistema web completo — aprovado

Objetivo: transformar o shell administrativo aprovado em um sistema web completo para operação diária do MEI.

Gate: todos os fluxos críticos utilizáveis em desktop e 360 px, com autorização, isolamento, idempotência, validação, estados vazios, erros, loading e recuperação testados.

### WEB-01 — Shell, navegação e identidade visual
- [x] WEB-01.1 Navegação administrativa responsiva entre visão geral, financeiro, fiscal, assinatura e configuração.
- [x] WEB-01.2 Estado ativo da seção, breadcrumbs, cabeçalho operacional e menu móvel acessível.
- [x] WEB-01.3 Componentes visuais padronizados com Tailwind para cards, tabelas, filtros, formulários, modais, alertas e estados vazios.
- [x] WEB-01.4 Sessão persistida, logout, recuperação de sessão e tratamento consistente de sessão expirada.
- [x] WEB-01.5 Acessibilidade: labels, foco visível, navegação por teclado, feedback de erro e contraste adequado.

Critérios: navegação no desktop e em 360 px sem rolagem horizontal; nenhum atalho funcional depende de hover.

### WEB-02 — Conta, perfil e onboarding
- [x] WEB-02.1 Fluxo completo de cadastro, login, validação de credenciais e recuperação visual de erros.
- [x] WEB-02.2 Onboarding guiado para tenant, organização, empresa, estabelecimento e perfil MEI.
- [x] WEB-02.3 Resumo das informações cadastradas e edição controlada do perfil temporal.
- [x] WEB-02.4 Impedimento de avanço quando dados obrigatórios ou vigências estiverem inválidas.
- [x] WEB-02.5 Aviso claro sobre dados não persistidos ao sair de formulários de várias etapas.

Critérios: provisionamento continua não duplicando estruturas; mudança de perfil preserva histórico e vigências sem sobreposição.

### WEB-03 — Contas e categorias financeiras
- [x] WEB-03.1 Listagem paginada ou incremental de contas e categorias por empresa.
- [x] WEB-03.2 Cadastro, consulta, edição e arquivamento de contas e categorias.
- [x] WEB-03.3 Filtros por tipo, situação e busca textual com estado vazio.
- [x] WEB-03.4 Proteção contra exclusão destrutiva de registros usados em lançamentos.
- [x] WEB-03.5 Confirmação de arquivamento e indicação clara de histórico preservado.

Critérios: somente a empresa autorizada acessa dados; arquivar não altera lançamentos históricos.

### WEB-04 — Lançamentos financeiros
- [ ] WEB-04.1 Listagem de lançamentos por período, direção, conta e categoria.
- [ ] WEB-04.2 Cadastro de receitas e despesas com valores decimais exatos, data de competência e descrição.
- [ ] WEB-04.3 Detalhe do lançamento, correção rastreável e preservação do registro original.
- [ ] WEB-04.4 Exclusão ou estorno somente por fluxo aprovado, sem perda de histórico.
- [ ] WEB-04.5 Feedback de sucesso, erro e duplicidade de operação.
- [ ] WEB-04.6 Exportação dos registros filtrados em formato documentado, quando não houver dados sensíveis em excesso no arquivo.

Critérios: o mesmo lançamento não pode ser criado duas vezes por repetição do formulário; qualquer correção mantém auditoria.

### WEB-05 — Contas a pagar e receber
- [ ] WEB-05.1 Listagem de obrigações financeiras abertas, vencidas e liquidadas.
- [ ] WEB-05.2 Cadastro de contas a pagar e receber com vencimento, valor e escopo.
- [ ] WEB-05.3 Baixa parcial e total com lançamento financeiro vinculado.
- [ ] WEB-05.4 Estorno ou correção de baixa com integridade do saldo.
- [ ] WEB-05.5 Filtros por situação, vencimento, conta e categoria.
- [ ] WEB-05.6 Indicadores de vencimento próximo, atraso e valor em aberto.

Critérios: repetir uma baixa com a mesma chave não cria segunda movimentação; baixa parcial não excede o saldo devido.

### WEB-06 — Fluxo de caixa e resultado
- [ ] WEB-06.1 Página de fluxo de caixa por período com saldo inicial, entradas, saídas e saldo final.
- [ ] WEB-06.2 Página de resultado gerencial por competência separada do fluxo de caixa.
- [ ] WEB-06.3 Filtros por período, conta e categoria sem mistura de critérios fiscais e financeiros.
- [ ] WEB-06.4 Resumo de entradas, saídas, saldo líquido e variação em relação ao período anterior.
- [ ] WEB-06.5 Explicação visual da diferença entre caixa e competência.

Critérios: os totais reconciliam com cenários automatizados e valores em decimal exato.

### WEB-07 — Receita bruta e limite MEI
- [ ] WEB-07.1 Dashboard de receita bruta fiscal elegível por período.
- [ ] WEB-07.2 Separação explícita entre receita fiscal, recebimentos e resultado contábil.
- [ ] WEB-07.3 Consulta da regra MEI vigente e de sua fonte registrada.
- [ ] WEB-07.4 Limite proporcional, alerta e excedente sem desenquadramento automático.
- [ ] WEB-07.5 Histórico de vigências aplicadas ao período selecionado.

Critérios: regra, fonte e vigência devem ser demonstráveis em testes; nenhum dado tributário será presumido por configuração local.

### WEB-08 — Obrigações fiscais
- [ ] WEB-08.1 Listagem de DAS mensal, declaração anual e demais obrigações aprovadas.
- [ ] WEB-08.2 Calendário e filtros por vencimento, situação e atraso.
- [ ] WEB-08.3 Registro de conclusão, observação e data efetiva.
- [ ] WEB-08.4 Reabertura ou correção controlada de uma conclusão.
- [ ] WEB-08.5 Orientação para apoio à declaração sem transmissão governamental automática.

Critérios: conclusão não transmite documentos nem declara obrigação fora do fluxo aprovado.

### WEB-09 — Assinaturas e capacidades
- [ ] WEB-09.1 Listagem de assinaturas do tenant com situação temporal.
- [ ] WEB-09.2 Criação e cancelamento com confirmação e motivo.
- [ ] WEB-09.3 Seleção das capacidades contratadas disponíveis no catálogo.
- [ ] WEB-09.4 Visibilidade imediata de direitos revogados e bloqueios associados.
- [ ] WEB-09.5 Tratamento de assinatura expirada, cancelada e sem capacidades.

Critérios: elegibilidade, capacidade contratada e permissão continuam sendo verificadas de forma independente no backend.

### WEB-10 — Administração e auditoria
- [ ] WEB-10.1 Gestão de membros e associação a tenant, organização, empresa e estabelecimento.
- [ ] WEB-10.2 Gestão de papéis e permissões aprovadas.
- [ ] WEB-10.3 Interface de auditoria para ações sensíveis com usuário, data, entidade e contexto.
- [ ] WEB-10.4 Confirmação para ações críticas e estados de sucesso/erro.
- [ ] WEB-10.5 Indicação de escopo ativo e prevenção de seleção cruzada de tenants.

Critérios: nenhuma operação aceitará tenantId do cliente sem associação e autorização; ações e entidades sensíveis serão auditáveis.

### WEB-11 — Qualidade, operação e testes
- [ ] WEB-11.1 Testes de componentes e fluxos críticos no frontend.
- [ ] WEB-11.2 Testes de autorização e isolamento cross-tenant por integração.
- [ ] WEB-11.3 Cenários de idempotência, decimal exato, vigência e integridade financeira.
- [ ] WEB-11.4 Testes visuais mínimos em desktop e 360 px.
- [ ] WEB-11.5 Runbook de implantação, backup, restauração e reversão do frontend.
- [ ] WEB-11.6 Observabilidade de erro, latência e disponibilidade sem dados pessoais ou segredos.

Gate final: build, lint, typecheck e testes aprovados; Docker saudável; backup/restore validado; fluxos críticos revisados e sem regressões.

## Sequenciamento recomendado

1. **Web-01** — consolidar a experiência administrativa.
2. **Web-02** — garantir onboarding completo e recuperável.
3. **Web-03 e Web-04** — concluir gestão financeira básica.
4. **Web-05 e Web-06** — entregar caixa e resultado conciliáveis.
5. **Web-07 e Web-08** — entregar acompanhamento fiscal sem afirmações jurídicas não validadas.
6. **Web-09 e Web-10** — concluir assinatura, membros, permissões e auditoria.
7. **Web-11** — validar o sistema integralmente.

## Decisões pendentes antes da implementação

- Confirmar quais itens de `WEB-10` entram no próximo ciclo comercial.
- Confirmar se exportação e auditoria serão incluídas na primeira entrega completa.
- Confirmar se requisitos fiscais de fontes oficiais serão fornecidos por responsável contábil antes de implementar regras adicionais.
- Confirmar se a interface será entregue por épico ou como convergência em um único release.

## Futuro
ME/EPP, outros regimes e módulos corporativos conforme validação comercial. Nenhuma data ou esforço foi estimado ainda.
