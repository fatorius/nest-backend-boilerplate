/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { LoginResponseDto } from 'src/auth/auth.dto';
import prisma from '../../../lib/prisma/prisma';

describe('Auth E2E - Login', () => {
    let app: INestApplication;

    const password = 'StrongP@ssw0rd!';
    let email: string;

    beforeAll(async () => {
        email = `e2e_login_${Date.now()}@test.com`;

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        // cria usuário (setup)
        await request(app.getHttpServer())
            .post('/users/register')
            .send({
                nome: 'E2E User',
                email,
                password,
            })
            .expect(201);
    });

    afterAll(async () => {
        await app.close();
    });

    it('deve autenticar com email e senha válidos', async () => {
        const response = await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email,
                password,
            })
            .expect(201);

        expect(response.body).toHaveProperty('token');
        expect(typeof response.body.token).toBe('string');
    });

    it('deve falhar com senha inválida', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email,
                password: 'wrong-password',
            })
            .expect(400);
    });

    it('deve falhar com email inexistente', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: 'e2e_nao_existe@test.com',
                password,
            })
            .expect(400);
    });
});

describe('Auth E2E - Verify Token', () => {
    let app: INestApplication;

    const password = 'StrongP@ssw0rd!';
    let email: string;
    let accessToken: string;

    beforeAll(async () => {
        email = `e2e_verify_${Date.now()}+e2e@test.com`;

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        // cria usuário
        await request(app.getHttpServer())
            .post('/users/register')
            .send({
                nome: 'Verify User',
                email,
                password,
            })
            .expect(201);

        // faz login para obter token
        const loginResponse = await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email,
                password,
            })
            .expect(201);

        accessToken = (loginResponse.body as LoginResponseDto).token;
    });

    afterAll(async () => {
        await prisma.user.deleteMany({
            where: {
                email: { contains: '+e2e@' },
            },
        });
        await prisma.$disconnect();
        await app.close();
    });

    it('deve validar um access token válido', async () => {
        const response = await request(app.getHttpServer())
            .post('/auth/verify')
            .set('Authorization', `Bearer ${accessToken}`)
            .expect(200);

        expect(response.body).toHaveProperty('userId');
    });

    it('deve falhar sem token', async () => {
        await request(app.getHttpServer()).post('/auth/verify').expect(401);
    });

    it('deve falhar com token malformado', async () => {
        await request(app.getHttpServer())
            .post('/auth/verify')
            .set('Authorization', 'Bearer token-invalido')
            .expect(401);
    });

    it('deve falhar com token inexistente no header Bearer', async () => {
        await request(app.getHttpServer())
            .post('/auth/verify')
            .set('Authorization', '')
            .expect(401);
    });

    it('não deve expor informações sensíveis do token', async () => {
        const response = await request(app.getHttpServer())
            .post('/auth/verify')
            .set('Authorization', `Bearer ${accessToken}`)
            .expect(200);

        expect(response.body).not.toHaveProperty('token');
        expect(response.body).not.toHaveProperty('signature');
        expect(response.body).not.toHaveProperty('payload');
    });
});
