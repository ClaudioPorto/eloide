# Instruções para agentes de desenvolvimento

## Missão
Desenvolver desde o início uma plataforma capaz de atender grandes empresas, mas implementar inicialmente apenas as funcionalidades necessárias para o MEI.

## Regras obrigatórias
- Leia docs/PRINCIPLES.md, docs/ARCHITECTURE.md, docs/PRD.md e ADRs antes de alterar código.
- Não duplique módulos por porte, natureza jurídica ou regime tributário.
- Separe tenant, organização, empresa e estabelecimento; valide escopo no servidor.
- Não confunda natureza jurídica, enquadramento, porte, regime e sistemática tributária.
- Implemente apenas capacidades aprovadas no backlog; não crie módulos futuros vazios.
- Valores monetários com decimal exato; datas fiscais com vigência explícita.
- Nunca confie em tenantId recebido do cliente sem verificar associação e autorização.
- Teste isolamento entre tenants, autorização, idempotência e integridade financeira.
- Não invente legislação, códigos oficiais ou disponibilidade de APIs; registre fontes e vigência.
- Não exponha segredos, tokens ou dados pessoais em logs; use variáveis de ambiente.
- Documente decisões relevantes em ADR; não altere decisões aprovadas sem autorização.

## Fluxo de trabalho
1. Identifique requisito e critérios de aceitação.
2. Examine código existente; proponha menor alteração coerente.
3. Implemente testes e funcionalidade.
4. Execute lint, typecheck e testes aplicáveis.
5. Informe arquivos alterados, resultados reais e bloqueios. Não declare testes não executados como aprovados.
