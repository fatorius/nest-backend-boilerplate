/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import prisma from '../../../lib/prisma/prisma';
import { LoginResponseDto } from 'src/auth/auth.dto';

describe('Auth E2E - Refresh Token', () => {
    let app: INestApplication;

    const password = 'StrongP@ssw0rd!';
    let email: string;
    let refreshToken: string;

    beforeAll(async () => {
        email = `e2e_refresh_${Date.now()}+e2e@test.com`;

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        // cria usuário
        await request(app.getHttpServer())
            .post('/users/register')
            .send({
                nome: 'Refresh User',
                email,
                password,
            })
            .expect(201);

        // login para obter refresh token
        const loginResponse = await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email,
                password,
            })
            .expect(201);

        refreshToken = (loginResponse.body as LoginResponseDto).refreshToken;
        expect(refreshToken).toBeDefined();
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

    it('deve gerar um novo access token com refresh token válido', async () => {
        const response = await request(app.getHttpServer())
            .post('/auth/refresh')
            .send({
                token: refreshToken,
            })
            .expect(200);

        expect(response.body).toHaveProperty('token');
        expect(typeof response.body.token).toBe('string');
    });

    it('deve falhar sem token no body', async () => {
        await request(app.getHttpServer())
            .post('/auth/refresh')
            .send({})
            .expect(401);
    });

    it('deve falhar com refresh token inválido', async () => {
        await request(app.getHttpServer())
            .post('/auth/refresh')
            .send({
                token: 'refresh-token-invalido',
            })
            .expect(401);
    });

    it('deve falhar com refresh token expirado', async () => {
        // token JWT válido estruturalmente, mas expirado
        const expiredToken =
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
            'eyJzdWIiOiJ1c2VyLWlkIiwiZXhwIjoxNjAwMDAwMDB9.' +
            'invalid-signature';

        await request(app.getHttpServer())
            .post('/auth/refresh')
            .send({
                token: expiredToken,
            })
            .expect(401);
    });

    it('não deve expor informações sensíveis', async () => {
        const response = await request(app.getHttpServer())
            .post('/auth/refresh')
            .send({
                token: refreshToken,
            })
            .expect(200);

        expect(response.body).not.toHaveProperty('refreshToken');
        expect(response.body).not.toHaveProperty('payload');
        expect(response.body).not.toHaveProperty('signature');
    });
});
