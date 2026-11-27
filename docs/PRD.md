# PRD — Eloide MEI v0.1

## Objetivo
Permitir que MEIs controlem finanças, receitas e obrigações administrativas em uma interface web mobile-first. Aplicativo Flutter auxiliar em etapa posterior do MVP. Arquitetura preparada para expansão.

## Escopo inicial proposto
| ID | Requisito | Aceitação mínima |
|---|---|---|
| CORE-01 | Cadastro e autenticação | Usuário autenticado cria ambiente autorizado; sessões inválidas são rejeitadas |
| CORE-02 | Estrutura empresarial | Provisionamento atômico de tenant, organização, empresa e estabelecimento |
| CORE-03 | Isolamento | Usuário A não lê nem modifica registros de B, inclusive por IDs diretos |
| CORE-04 | Perfil MEI | Perfil com natureza, enquadramento e sistemática separados; histórico com vigência |
| CORE-05 | Capacidades | API bloqueia operação sem permissão ou capacidade aplicável |
| FIN-01 | Contas e categorias | Cadastro e consulta por empresa; arquivamento preserva histórico |
| FIN-02 | Receitas e despesas | Registro com valor decimal, data, categoria e escopo; correções rastreáveis |
| FIN-03 | Contas a pagar e receber | Vencimento, status, baixa parcial/total; baixa não duplica caixa |
| FIN-04 | Fluxo de caixa | Saldo inicial + entradas liquidadas - saídas liquidadas; filtros por período |
| FIN-05 | Resultado gerencial | Receita e despesa por competência quando registrada; não confundir caixa com lucro |
| FIS-01 | Receita bruta | Consolidação por período a partir de registros fiscais elegíveis, sem confundir recebimentos com receita |
| FIS-02 | Limite MEI | Regras com fonte, vigência, limite proporcional e categoria aplicável; alertas sem desenquadramento automático |
| FIS-03 | Obrigações | Acompanhamento de DAS e apoio à declaração anual; sem transmissão automática inicialmente |
| WEB-01 | Mobile-first | Fluxos principais utilizáveis em tela de 360px sem rolagem horizontal |
| MOB-01 | Flutter auxiliar | Consulta resumida e lançamento rápido via API autenticada; escopo offline a definir |

## Fora do escopo
Lucro Real/Presumido, folha completa, consolidação contábil, produção industrial, governança corporativa, integração governamental automática e verticais especializadas. Não implementar estruturas sem uso atual salvo necessidade comprovada de fundação.

## Requisitos não funcionais
Testes automatizados de autorização, isolamento, precisão financeira e transações; logs sem segredos; migrações reproduzíveis; documentação OpenAPI; acessibilidade; backup e restauração testados antes de produção. Metas de latência, disponibilidade e retenção deverão ser definidas após seleção de infraestrutura.

## Pendências
Validar regras fiscais com fonte oficial e profissional contábil; decidir modelo de assinatura, autenticação, deploy, detalhes do aplicativo e escopo de relatórios. Nenhum valor tributário é fixado nesta versão.
