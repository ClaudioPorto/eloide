import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const testEmail = `identity-${Date.now()}@example.com`;
  const tenantIds: string[] = [];

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = moduleFixture.get(PrismaService);
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('returns health and readiness probes', async () => {
    await request(app.getHttpServer())
      .get('/healthz')
      .expect(200)
      .expect({ status: 'ok' });

    await request(app.getHttpServer())
      .get('/readyz')
      .expect(200)
      .expect({ status: 'ready' });
  });

  it('registers a tenant and rejects membership for another tenant', async () => {
    process.env.JWT_SECRET = 'test-secret-with-enough-length';

    const registered = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: testEmail,
        password: 'a-long-password-123',
        displayName: 'Identity Test',
        tenantName: 'Tenant Test',
      })
      .expect(201);

    const accessToken = registered.body.accessToken as string;
    const tenantId = registered.body.tenant.id as string;
    tenantIds.push(tenantId);

    await request(app.getHttpServer())
      .get('/me/memberships')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200);

    await request(app.getHttpServer())
      .get('/me/memberships')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', '00000000-0000-0000-0000-000000000000')
      .expect(401);

    await request(app.getHttpServer())
      .get('/platform/capabilities')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.some((entry: { code: string }) => entry.code === 'profile.write')).toBe(true);
        expect(body.some((entry: { code: string }) => entry.code === 'financial.write')).toBe(true);
        expect(body.some((entry: { code: string }) => entry.code === 'fiscal.write')).toBe(true);
      });

    const provisioned = await request(app.getHttpServer())
      .post('/enterprise/provision')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        organizationName: 'Organization Test',
        companyName: 'Company Test',
        establishmentName: 'Establishment Test',
      })
      .expect(201);

    expect(provisioned.body.organization.tenantId).toBe(tenantId);
    expect(provisioned.body.company.tenantId).toBe(tenantId);
    expect(provisioned.body.establishment.tenantId).toBe(tenantId);
    const companyId = provisioned.body.company.id as string;

    await request(app.getHttpServer())
      .get('/enterprise/classification-catalog')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.some((entry: { code: string }) => entry.code === 'MEI')).toBe(true);
        expect(body.some((entry: { code: string }) => entry.code === 'SIMEI')).toBe(true);
      });

    await request(app.getHttpServer())
      .post(`/enterprise/companies/${companyId}/profiles`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        legalNatureCode: 'EI',
        qualificationCode: 'MEI',
        officialSizeCode: 'MEI',
        taxRegimeCode: 'SIMPLES_NACIONAL',
        taxSystemCode: 'SIMEI',
        validFrom: '2026-11-27',
        sourceUrl: 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
        sourceNote: 'Perfil inicial de teste',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/enterprise/companies/${companyId}/profiles`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        legalNatureCode: 'EI',
        qualificationCode: 'MEI',
        officialSizeCode: 'MEI',
        taxRegimeCode: 'SIMPLES_NACIONAL',
        taxSystemCode: 'SIMEI',
        validFrom: '2027-01-01',
        validTo: '2027-12-31',
      })
      .expect(409);

    await request(app.getHttpServer())
      .post(`/enterprise/companies/${companyId}/profiles`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        legalNatureCode: 'INVALID',
        qualificationCode: 'MEI',
        officialSizeCode: 'MEI',
        taxRegimeCode: 'SIMPLES_NACIONAL',
        taxSystemCode: 'SIMEI',
        validFrom: '2027-01-01',
      })
      .expect(400);

    const profileCountAfterRejectedWrites = await prisma.businessProfile.count({
      where: { tenantId, companyId },
    });
    expect(profileCountAfterRejectedWrites).toBe(1);

    await prisma.businessProfile.updateMany({
      where: { tenantId, companyId, validTo: null },
      data: { validTo: new Date('2026-12-31T00:00:00.000Z') },
    });

    await request(app.getHttpServer())
      .post(`/enterprise/companies/${companyId}/profiles`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        legalNatureCode: 'EI',
        qualificationCode: 'MEI',
        officialSizeCode: 'MEI',
        taxRegimeCode: 'SIMPLES_NACIONAL',
        taxSystemCode: 'SIMEI',
        validFrom: '2027-01-01',
      })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/enterprise/companies/${companyId}/profiles`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(2);
        expect(body.some((profile: { validFrom: string }) =>
          profile.validFrom.startsWith('2027-01-01'),
        )).toBe(true);
      });

    await request(app.getHttpServer())
      .get('/enterprise')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].companies).toHaveLength(1);
        expect(body[0].companies[0].establishments).toHaveLength(1);
      });

    const accountCreated = await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/accounts`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({ name: 'Conta Principal', type: 'BANK' })
      .expect(201);
    const accountId = accountCreated.body.id as string;

    await request(app.getHttpServer())
      .patch(`/financial/companies/${companyId}/accounts/${accountId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({ name: 'Conta Corrente', type: 'BANK' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.name).toBe('Conta Corrente');
      });

    await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/accounts`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({ name: 'Conta Corrente', type: 'BANK' })
      .expect(409);

    const incomeCategoryId = (
      await request(app.getHttpServer())
        .post(`/financial/companies/${companyId}/categories`)
        .set('Authorization', `Bearer ${accessToken}`)
        .set('X-Tenant-Id', tenantId)
        .send({ name: 'Vendas', direction: 'INCOME' })
        .expect(201)
    ).body.id as string;

    const expenseCategoryId = (
      await request(app.getHttpServer())
        .post(`/financial/companies/${companyId}/categories`)
        .set('Authorization', `Bearer ${accessToken}`)
        .set('X-Tenant-Id', tenantId)
        .send({ name: 'Despesas Gerais', direction: 'EXPENSE' })
        .expect(201)
    ).body.id as string;

    await request(app.getHttpServer())
      .patch(`/financial/companies/${companyId}/categories/${expenseCategoryId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({ name: 'Custos Gerais', direction: 'EXPENSE' })
      .expect(200)
      .expect(({ body }) => {
        expect(body.name).toBe('Custos Gerais');
      });

    const entryCreated = await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/entries`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        accountId,
        categoryId: incomeCategoryId,
        amount: '1500.40',
        occurredOn: '2026-12-10',
        description: 'Primeira venda',
      })
      .expect(201);
    const entryId = entryCreated.body.id as string;

    await request(app.getHttpServer())
      .patch(`/financial/companies/${companyId}/accounts/${accountId}/archive`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(409);

    await request(app.getHttpServer())
      .patch(`/financial/companies/${companyId}/categories/${incomeCategoryId}/archive`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(409);

    await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/entries`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        accountId,
        categoryId: incomeCategoryId,
        amount: '1500.405',
        occurredOn: '2026-12-10',
      })
      .expect(400);

    await request(app.getHttpServer())
      .patch(`/financial/companies/${companyId}/entries/${entryId}/correct`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        reason: 'Ajuste de valor e categoria',
        categoryId: incomeCategoryId,
        amount: '1300.30',
        description: 'Venda corrigida',
      })
      .expect(200);

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/entries?direction=INCOME&from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].amount).toBe('1300.3');
        expect(body[0].description).toBe('Venda corrigida');
      });

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/entries/${entryId}/revisions`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].reason).toBe('Ajuste de valor e categoria');
        expect(body[0].previousAmount).toBe('1500.4');
        expect(body[0].nextAmount).toBe('1300.3');
      });

    const obligationCreated = await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/obligations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        categoryId: incomeCategoryId,
        totalAmount: '1000.00',
        dueOn: '2026-12-31',
        description: 'Recebimento parcelado',
      })
      .expect(201);
    const obligationId = obligationCreated.body.id as string;

    const entryCountBeforeSettlements = await prisma.financialEntry.count({
      where: { tenantId, companyId },
    });

    const firstSettlement = await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/obligations/${obligationId}/settlements`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        accountId,
        amount: '300.00',
        settledOn: '2026-12-20',
        idempotencyKey: 'parcel-1',
      })
      .expect(201);
    const firstSettlementId = firstSettlement.body.id as string;

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/obligations?status=PARTIALLY_SETTLED`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].settledAmount).toBe('300');
      });

    const secondTrySameKey = await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/obligations/${obligationId}/settlements`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        accountId,
        amount: '300.00',
        settledOn: '2026-12-20',
        idempotencyKey: 'parcel-1',
      })
      .expect(201);
    expect(secondTrySameKey.body.id).toBe(firstSettlementId);

    const entryCountAfterSameKeyRetry = await prisma.financialEntry.count({
      where: { tenantId, companyId },
    });
    expect(entryCountAfterSameKeyRetry).toBe(entryCountBeforeSettlements + 1);

    await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/obligations/${obligationId}/settlements`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        accountId,
        amount: '700.00',
        settledOn: '2026-12-29',
        idempotencyKey: 'parcel-2',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/obligations`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        categoryId: expenseCategoryId,
        totalAmount: '200.00',
        dueOn: '2026-12-29',
        description: 'Office rent',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/financial/companies/${companyId}/obligations/${obligationId}/settlements`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        accountId,
        amount: '1.00',
        settledOn: '2026-12-30',
        idempotencyKey: 'parcel-over',
      })
      .expect(409);

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/obligations/${obligationId}/settlements`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(2);
      });

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/obligations?status=SETTLED`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].status).toBe('SETTLED');
        expect(body[0].settledAmount).toBe('1000');
      });

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/cash-flow?from=2026-12-01&to=2026-12-31&openingBalance=100.50`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.incomeSettled).toBe('2300.3');
        expect(body.expenseSettled).toBe('0');
        expect(body.netSettled).toBe('2300.3');
        expect(body.openingBalance).toBe('100.5');
        expect(body.closingBalance).toBe('2400.8');
      });

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/managerial-result?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.incomeByCompetence).toBe('2300.3');
        expect(body.expenseByCompetence).toBe('200');
        expect(body.netResult).toBe('2100.3');
        expect(body.breakdown.manualIncome).toBe('1300.3');
        expect(body.breakdown.manualExpense).toBe('0');
        expect(body.breakdown.obligationIncome).toBe('1000');
        expect(body.breakdown.obligationExpense).toBe('200');
      });

    await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/revenue-records`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        recognizedOn: '2026-12-15',
        grossAmount: '900.10',
        description: 'Nota fiscal de serviço',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/revenue-records`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        recognizedOn: '2026-12-20',
        grossAmount: '99.90',
        eligible: false,
        description: 'Registro não elegível',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/revenue-records`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        recognizedOn: '2027-01-03',
        grossAmount: '100.00',
        description: 'Competência fora do período',
      })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${companyId}/gross-revenue?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.totalGrossRevenue).toBe('900.1');
        expect(body.recordsCount).toBe(1);
        expect(body.byMonth).toHaveLength(1);
        expect(body.byMonth[0].competence).toBe('2026-12');
        expect(body.byMonth[0].grossRevenue).toBe('900.1');
      });

    await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/limit-rules`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        category: 'MEI_GROSS_REVENUE',
        annualLimitAmount: '1000.00',
        warningThresholdPercent: '80.00',
        validFrom: '2026-01-01',
        validTo: '2026-12-31',
        sourceUrl: 'https://exemplo.gov/regra-mei',
        sourceNote: 'Regra de teste para alerta',
        applicableQualificationCode: 'MEI',
      })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${companyId}/limit-alert?from=2026-01-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('WARNING');
        expect(body.applicableRevenue).toBe('900.1');
        expect(body.noAutoDisqualification).toBe(true);
      });

    await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/revenue-records`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        recognizedOn: '2026-12-22',
        grossAmount: '250.00',
        description: 'Receita adicional',
      })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${companyId}/limit-alert?from=2026-01-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('EXCEEDED');
        expect(body.applicableRevenue).toBe('1150.1');
        expect(body.exceededBy).toBe('150.1');
        expect(body.noAutoDisqualification).toBe(true);
      });

    const dasItemCreated = await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/compliance-items`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        type: 'DAS_MONTHLY',
        competenceStart: '2026-12-01',
        competenceEnd: '2026-12-31',
        dueOn: '2027-01-20',
        amountDue: '95.40',
        sourceUrl: 'https://www8.receita.fazenda.gov.br/simplesnacional/',
        sourceNote: 'Acompanhamento DAS mensal',
        description: 'DAS competência 2026-12',
      })
      .expect(201);
    const dasItemId = dasItemCreated.body.id as string;

    const annualItemCreated = await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/compliance-items`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        type: 'ANNUAL_DECLARATION',
        competenceStart: '2026-01-01',
        competenceEnd: '2026-12-31',
        dueOn: '2027-05-31',
        sourceUrl: 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor',
        sourceNote: 'Apoio declaração anual',
        description: 'Entrega da DASN-SIMEI',
      })
      .expect(201);
    const annualItemId = annualItemCreated.body.id as string;

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${companyId}/compliance-items?type=ANNUAL_DECLARATION`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(annualItemId);
        expect(body[0].status).toBe('OPEN');
      });

    await request(app.getHttpServer())
      .patch(`/fiscal/companies/${companyId}/compliance-items/${annualItemId}/complete`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        completedOn: '2027-03-10',
        completionProtocol: 'PROTOCOLO-DECL-2027',
        completionNote: 'Transmitida manualmente no portal oficial',
      })
      .expect(200)
      .expect(({ body }) => {
        expect(body.status).toBe('COMPLETED');
        expect(body.completionProtocol).toBe('PROTOCOLO-DECL-2027');
      });

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${companyId}/compliance-items?status=OPEN`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].id).toBe(dasItemId);
      });

    const subscriptionCreated = await request(app.getHttpServer())
      .post('/billing/tenant/subscriptions')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        name: 'Fiscal Writer Trial',
        startsAt: '2026-01-01',
        capabilityCodes: ['fiscal.write'],
        sourceUrl: 'https://eloide.com/contratos/fiscal-writer-trial',
      })
      .expect(201);
    const subscriptionId = subscriptionCreated.body.id as string;

    await request(app.getHttpServer())
      .get('/billing/tenant/subscriptions')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.some((entry: { id: string }) => entry.id === subscriptionId)).toBe(true);
      });

    await request(app.getHttpServer())
      .patch(`/billing/tenant/subscriptions/${subscriptionId}/cancel`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        canceledAt: '2026-11-27',
        reason: 'Fim do período de teste',
      })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/fiscal/companies/${companyId}/revenue-records`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        recognizedOn: '2026-12-25',
        grossAmount: '10.00',
        description: 'Não deve permitir sem capacidade ativa',
      })
      .expect(403);

    await request(app.getHttpServer())
      .post(`/mobile/companies/${companyId}/quick-entry`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .send({
        accountId,
        categoryId: expenseCategoryId,
        amount: '25.00',
        occurredOn: '2026-12-27',
        description: 'Lançamento rápido mobile',
      })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/mobile/companies/${companyId}/summary?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body.cashFlow.incomeSettled).toBe('2300.3');
        expect(body.cashFlow.expenseSettled).toBe('25');
        expect(body.cashFlow.netSettled).toBe('2275.3');
        expect(body.openObligationsCount).toBe(1);
        expect(body.recentEntries.length).toBeGreaterThan(0);
      });

    await request(app.getHttpServer())
      .patch(`/financial/companies/${companyId}/accounts/${accountId}/archive`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(409);

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/accounts`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
      });

    await request(app.getHttpServer())
      .get(`/financial/companies/${companyId}/accounts?includeArchived=true`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].archivedAt).toBeNull();
      });

    await request(app.getHttpServer())
      .patch(`/financial/companies/${companyId}/categories/${incomeCategoryId}/archive`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(409);

    await request(app.getHttpServer())
      .post('/enterprise/provision')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', '00000000-0000-0000-0000-000000000000')
      .send({
        organizationName: 'Cross Tenant',
        companyName: 'Cross Tenant',
        establishmentName: 'Cross Tenant',
      })
      .expect(401);

    const secondEmail = `identity-b-${Date.now()}@example.com`;
    const secondRegistered = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: secondEmail,
        password: 'another-long-password-123',
        displayName: 'Tenant B',
        tenantName: 'Tenant B',
      })
      .expect(201);
    const secondTenantId = secondRegistered.body.tenant.id as string;
    tenantIds.push(secondTenantId);
    const secondToken = secondRegistered.body.accessToken as string;

    const secondProvisioned = await request(app.getHttpServer())
      .post('/enterprise/provision')
      .set('Authorization', `Bearer ${secondToken}`)
      .set('X-Tenant-Id', secondTenantId)
      .send({
        organizationName: 'Tenant B Organization',
        companyName: 'Tenant B Company',
        establishmentName: 'Tenant B Establishment',
      })
      .expect(201);
    const secondCompanyId = secondProvisioned.body.company.id as string;

    await request(app.getHttpServer())
      .get(`/enterprise/companies/${secondCompanyId}/profiles`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/financial/companies/${secondCompanyId}/accounts`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/financial/companies/${secondCompanyId}/entries`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/financial/companies/${secondCompanyId}/cash-flow?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/financial/companies/${secondCompanyId}/managerial-result?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${secondCompanyId}/gross-revenue?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${secondCompanyId}/limit-alert?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/fiscal/companies/${secondCompanyId}/compliance-items`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/mobile/companies/${secondCompanyId}/summary?from=2026-12-01&to=2026-12-31`)
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(404);

    await request(app.getHttpServer())
      .get('/billing/tenant/subscriptions')
      .set('Authorization', `Bearer ${secondToken}`)
      .set('X-Tenant-Id', tenantId)
      .expect(401);

    await request(app.getHttpServer())
      .get('/enterprise')
      .set('Authorization', `Bearer ${secondToken}`)
      .set('X-Tenant-Id', secondTenantId)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].name).toBe('Tenant B Organization');
      });
  });

  afterEach(async () => {
    await prisma.user.deleteMany({ where: { email: { contains: 'identity-' } } });
    for (const tenantId of tenantIds) {
      await prisma.tenant.delete({ where: { id: tenantId } }).catch(() => undefined);
    }
    await app.close();
  });
});
