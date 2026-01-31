/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { UsersService } from '../users/users.service';
import prisma from '../../lib/prisma/prisma';
import { AuthUseCases } from './auth.usecases';
import { UnauthorizedException } from '@nestjs/common';
import { LoginService } from '../login/login.service';

describe('auth use-case:login', () => {
    let usecase: AuthUseCases;

    const mockAuthService = {
        comparePassword: jest.fn(),
        createLogin: jest.fn(),
        generateJwt: jest.fn().mockReturnValue('valid-jwt-token'),
        generateRefreshToken: jest.fn().mockReturnValue('valid-refresh-token'),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        usecase = new AuthUseCases(
            mockAuthService as any,
            new UsersService(),
            new LoginService(),
        );
    });

    it('authenticates user with valid email and password', async () => {
        jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
            id: '1',
            email: 'user@email.com',
            password: 'hashed-password',
            nome: 'User',
            active: true,
            created_at: new Date(),
        } as any);

        mockAuthService.comparePassword.mockReturnValue(true);

        const result = await usecase.login('user@email.com', 'password123');

        expect(result.token).toBeDefined();
        expect(result.id).toBe('1');
        expect(result.email).toBe('user@email.com');
        expect(result).toHaveProperty('refreshToken');
        expect(result).toHaveProperty('token');

        expect(mockAuthService.comparePassword).toHaveBeenCalledWith(
            'password123',
            'hashed-password',
        );

        expect(mockAuthService.generateJwt).toHaveBeenCalledWith('1');

        expect(mockAuthService.createLogin).toHaveBeenCalledWith(
            '1',
            'valid-refresh-token',
        );
    });

    it('rejects login with non-existent email', async () => {
        jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);

        await expect(
            usecase.login('user@email.com', 'password123'),
        ).rejects.toThrow('Email inválido');

        expect(mockAuthService.comparePassword).not.toHaveBeenCalled();
        expect(mockAuthService.generateJwt).not.toHaveBeenCalled();
    });

    it('rejects login with invalid password', async () => {
        jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
            id: '1',
            email: 'user@email.com',
            password: 'hashed-password',
            nome: 'User',
            active: true,
            created_at: new Date(),
        } as any);

        mockAuthService.comparePassword.mockReturnValue(false);

        await expect(
            usecase.login('user@email.com', 'wrong-password'),
        ).rejects.toThrow('Senha incorreta');

        expect(mockAuthService.generateJwt).not.toHaveBeenCalled();
    });

    it('rejects empty email', async () => {
        await expect(usecase.login('', 'password123')).rejects.toThrow(
            'Email inválido',
        );
    });

    it('rejects empty password', async () => {
        await expect(usecase.login('user@email.com', '')).rejects.toThrow(
            'Senha inválida',
        );
    });

    it('rejects invalid email format', async () => {
        await expect(
            usecase.login('invalid-email', 'password123'),
        ).rejects.toThrow('Email inválido');
    });
});

describe('auth use-case:validate-token', () => {
    let usecase: AuthUseCases;

    const mockAuthService = {
        decodeToken: jest.fn(),
    };
    const mockUserService = {
        getUserById: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        usecase = new AuthUseCases(
            mockAuthService as any,
            mockUserService as any,
            new LoginService(),
        );
    });

    it('deve validar um access token válido', async () => {
        mockAuthService.decodeToken.mockReturnValue({ userId: '1' });

        mockUserService.getUserById.mockReturnValue({ userId: '1' });

        const result = await usecase.validateToken('valid-token');

        expect(result).toEqual({
            userId: '1',
        });
    });

    it('deve rejeitar token expirado', async () => {
        mockAuthService.decodeToken.mockImplementation(() => {
            throw new UnauthorizedException('Token expired');
        });

        await expect(usecase.validateToken('expired-token')).rejects.toThrow(
            UnauthorizedException,
        );
    });

    it('deve rejeitar token inválido ou malformado', async () => {
        mockAuthService.decodeToken.mockImplementation(() => {
            throw new Error('jwt malformed');
        });

        await expect(usecase.validateToken('invalid-token')).rejects.toThrow(
            UnauthorizedException,
        );
    });

    it('deve rejeitar token associado a usuário inexistente', async () => {
        mockAuthService.decodeToken.mockReturnValue({
            userId: 'id-nao-existente',
        });

        mockUserService.getUserById.mockRejectedValue(UnauthorizedException);

        await expect(usecase.validateToken('valid-token')).rejects.toThrow(
            UnauthorizedException,
        );
    });

    it('deve lançar Unauthorized para ausência de token', async () => {
        await expect(usecase.validateToken(undefined as any)).rejects.toThrow(
            UnauthorizedException,
        );
    });
});

describe('auth use-case: refresh-token', () => {
    let usecase: AuthUseCases;
    let mockAuthService: any;
    let mockLoginService: any;

    beforeEach(() => {
        jest.resetAllMocks();

        mockAuthService = {
            generateJwt: jest.fn(),
            isRefreshTokenValid: jest.fn(),
        };

        mockLoginService = {
            getLoginByRefreshToken: jest.fn(),
        };

        usecase = new AuthUseCases(
            mockAuthService,
            new UsersService(),
            mockLoginService,
        );
    });

    it('deve gerar um novo access token com refresh token válido', async () => {
        const refreshToken = 'valid-refresh-token';

        mockLoginService.getLoginByRefreshToken.mockReturnValue({
            user_id: 'user-1',
        });

        mockAuthService.isRefreshTokenValid.mockReturnValue(true);

        mockAuthService.generateJwt.mockReturnValue('new-access-token');

        const result = await usecase.refreshToken(refreshToken);

        expect(result).toEqual({
            token: 'new-access-token',
        });

        expect(mockAuthService.isRefreshTokenValid).toHaveBeenCalledWith(
            refreshToken,
        );
        expect(mockLoginService.getLoginByRefreshToken).toHaveBeenCalledWith(
            refreshToken,
        );
        expect(mockAuthService.generateJwt).toHaveBeenCalledWith('user-1');
    });

    it('deve rejeitar ausência de refresh token', async () => {
        await expect(usecase.refreshToken(undefined as any)).rejects.toThrow(
            UnauthorizedException,
        );
    });

    it('deve rejeitar refresh token inexistente no banco', async () => {
        const refreshToken = 'not-found-token';

        mockLoginService.getLoginByRefreshToken.mockRejectedValue(Error);

        await expect(usecase.refreshToken(refreshToken)).rejects.toThrow(
            UnauthorizedException,
        );
    });

    it('deve rejeitar refresh token expirado ou inválido', async () => {
        const refreshToken = 'expired-token';

        mockLoginService.getLoginByRefreshToken.mockReturnValue({
            user_id: 'user-1',
        });

        mockAuthService.isRefreshTokenValid.mockReturnValue(false);

        await expect(usecase.refreshToken(refreshToken)).rejects.toThrow(
            UnauthorizedException,
        );
    });
});
