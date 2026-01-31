/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import prisma from '../../../lib/prisma/prisma';

describe('POST /users/register (integration)', () => {
    let app: INestApplication;

    const TEST_EMAIL = 'test_user+e2e@plotu.local';

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleRef.createNestApplication();
        await app.init();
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

    it('registers a user successfully', async () => {
        const response = await request(app.getHttpServer())
            .post('/users/register')
            .send({
                nome: 'Hugo Souza',
                email: TEST_EMAIL,
                password: 'password123',
            })
            .expect(201);

        expect(response.body.id).toBeDefined();
        expect(response.body.email).toBe(TEST_EMAIL);

        const userInDb = await prisma.user.findUnique({
            where: { email: TEST_EMAIL },
        });

        expect(userInDb).not.toBeNull();
        expect(userInDb!.password).not.toBe('password123');
    });

    it('rejects duplicate email', async () => {
        await request(app.getHttpServer()).post('/users/register').send({
            nome: 'Hugo Souza',
            email: TEST_EMAIL,
            password: 'password123',
        });

        await request(app.getHttpServer())
            .post('/users/register')
            .send({
                nome: 'Hugo Souza',
                email: TEST_EMAIL,
                password: 'password123',
            })
            .expect(400);
    });

    it('rejects invalid email', async () => {
        await request(app.getHttpServer())
            .post('/users/register')
            .send({
                email: 'invalid-email',
                password: 'password123',
            })
            .expect(400);
    });
});
