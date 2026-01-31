/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import prisma from '../../../lib/prisma/prisma';

describe('Auth E2E - Login', () => {
    let app: INestApplication;

    const password = 'StrongP@ssw0rd!';
    let email: string;

    beforeAll(async () => {
        email = `e2e_login_${Date.now()}+e2e@test.com`;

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
        await prisma.user.deleteMany({
            where: {
                email: { contains: '+e2e@' },
            },
        });
        await prisma.$disconnect();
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
