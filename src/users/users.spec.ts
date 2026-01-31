/* eslint-disable @typescript-eslint/no-unsafe-argument */
import prisma from '../../lib/prisma/prisma';
import { Prisma } from '@prisma/client';
import { UsersUseCases } from './users.usecases';
import { UsersService } from './users.service';

describe('user user-case:register', () => {
    let usecase: UsersUseCases;

    const mockAuthService = {
        hashPassword: jest.fn().mockReturnValue('hashed-password'),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        usecase = new UsersUseCases(mockAuthService as any, new UsersService());
    });

    it('creates a user with valid email and password', async () => {
        jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
        jest.spyOn(prisma.user, 'create').mockResolvedValue({
            id: '1',
            email: 'user@email.com',
        } as any);

        const user = await usecase.register(
            'Teste User',
            'user@email.com',
            'password123',
        );

        expect(user.id).toBeDefined();
        expect(user.email).toBe('user@email.com');
    });

    it('rejects duplicate email', async () => {
        jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
            id: '1',
            email: 'user@email.com',
        } as any);

        const createSpy = jest.spyOn(prisma.user, 'create');

        await expect(
            usecase.register('Teste User', 'user@email.com', 'password123'),
        ).rejects.toThrow('Email já cadastrado');

        expect(createSpy).not.toHaveBeenCalled();
    });

    it('hashes the password before saving', async () => {
        jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
        const createSpy = jest.spyOn(prisma.user, 'create').mockResolvedValue({
            id: '1',
            email: 'user@email.com',
            nome: 'User',
            password: 'hashed',
            active: true,
            created_at: new Date(),
        });

        await usecase.register('Teste User', 'user@email.com', 'password123');

        expect(createSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    password: expect.any(String) as string,
                }) as unknown as Prisma.UserCreateArgs,
            }),
        );

        const callArgs = createSpy.mock.calls[0][0] as Prisma.UserCreateArgs;

        expect(callArgs.data.password).not.toBe('password123');
    });

    it('rejects empty name', async () => {
        await expect(
            usecase.register('', 'user@email.com', 'password123'),
        ).rejects.toThrow();
    });

    it('rejects empty email', async () => {
        await expect(
            usecase.register('Teste User', '', 'password123'),
        ).rejects.toThrow('Email inválido');
    });

    it('rejects empty password', async () => {
        await expect(
            usecase.register('Teste User', 'user@email.com', ''),
        ).rejects.toThrow('Senha inválida');
    });

    it('rejects invalid email', async () => {
        await expect(
            usecase.register('Teste User', 'invalid-email', 'password123'),
        ).rejects.toThrow('Email inválido');
    });
});
