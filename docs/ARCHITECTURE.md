# Arquitetura de referência

## Proposta tecnológica (pendente de ADR definitivo)
Web Next.js/TypeScript, API NestJS REST/OpenAPI, PostgreSQL/Prisma, Flutter/Dart. Monólito modular inicial. Redis, filas e workers somente quando justificados. Provedor de autenticação, hospedagem e pagamentos ainda não selecionados definitivamente.

## Limites de domínio
- Platform: identidade, tenant, associação, autorização, catálogo de capacidades, auditoria.
- Enterprise: organização, empresa, estabelecimento, perfil empresarial temporal, elegibilidade.
- Financial: contas, lançamentos, recebíveis, pagamentos, relatórios.
- Fiscal: receitas fiscais, obrigações MEI e regras versionadas, separado do caixa.
- Billing: contratos e direitos de utilização.
- Verticais: módulos especializados futuros, sem dependência inversa do Core.

## Organização do frontend web

- `src/app`: apenas rotas, layouts e composição das páginas do Next.js.
- `src/features`: regras e interfaces agrupadas por domínio (auth, financeiro, fiscal, assinatura, configuração, sessão e administração).
- `src/components`: componentes visuais compartilhados e shells transversais.
- `src/domain`: contratos e tipos do domínio consumidos pelo frontend.
- `src/lib`: infraestrutura compartilhada, como cliente HTTP e persistência de sessão.

Cada módulo administrativo possui rota própria. Providers concentram estado transversal; páginas coordenam componentes do módulo sem incorporar chamadas diretas compartilhadas entre domínios.

Módulos de navegação possuem dashboard próprio e submenus por entidade ou ação. Listagens usam o componente `DataTable` compartilhado, com busca, filtros, paginação, estado vazio e ações por linha. Operações financeiras e fiscais preservam histórico; ações destrutivas são substituídas por arquivamento, cancelamento ou correção rastreável.

## Dados e segurança
Tenant → Organization → Company → Establishment. Membership associa identidade a escopos autorizados. Entidades empresariais incluem tenant_id; chaves compostas impedem referências cruzadas. RLS como defesa adicional, com papel de aplicação sem bypass e contexto transacional testado. Acesso negado por padrão. CNPJ tratado como texto, sem pressupor formato exclusivamente numérico.

Perfil empresarial: natureza oficial, forma societária, enquadramento, porte oficial, segmentação econômica (com esquema de classificação), regime e sistemática, CNAE. Vigências sem sobreposição; mudanças registradas e auditadas. MEI é enquadramento, SIMEI é sistemática. SLU é configuração de sociedade limitada. Catálogos devem aceitar novos códigos sem migrações destrutivas.

## Capacidades
Acesso exige identidade válida, escopo, elegibilidade aplicável, direito contratual, capacidade habilitada e permissão. Feature flags não substituem autorização. Perfis sugerem capacidades, não replicam módulos.

## Integração
Contratos explícitos entre domínios; sem acesso direto a tabelas privadas de outro módulo. Eventos duráveis com outbox quando houver processamento assíncrono. Consumidores idempotentes. API versionada; erros estruturados. Flutter usa a mesma API; offline e resolução de conflitos serão especificados antes de implementação.

## Escala
Preparar fronteiras de domínio e telemetria; medir antes de extrair serviços. Banco compartilhado inicial; isolamento dedicado futuro sujeito a requisitos. Backups, restauração, migrações e testes de carga antes da produção.
