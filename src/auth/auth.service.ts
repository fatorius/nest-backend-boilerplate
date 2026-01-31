import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../../lib/prisma/prisma';

@Injectable()
export class AuthService {
    HASH_SALT_ROUNDS: number;
    JWT_SECRET_KEY: string;
    REFRESH_JWT_SECRET_KEY: string;

    constructor(private config: ConfigService) {
        this.HASH_SALT_ROUNDS = 12;
        this.JWT_SECRET_KEY = config.get<string>('JWT_SECRET_KEY') as string;
        this.REFRESH_JWT_SECRET_KEY = config.get<string>(
            'REFRESH_JWT_SECRET_KEY',
        ) as string;
    }

    async hashPassword(password: string) {
        return await bcrypt.hash(password, this.HASH_SALT_ROUNDS);
    }

    comparePassword(password: string, hashedPassword: string) {
        return bcrypt.compareSync(password, hashedPassword);
    }

    async createLogin(userId: string, refreshToken: string) {
        return await prisma.login.create({
            data: {
                user_id: userId,
                refresh_token: refreshToken,
            },
        });
    }

    generateJwt(userId: string) {
        return jwt.sign({ userId: userId }, this.JWT_SECRET_KEY, {
            expiresIn: '1h',
        });
    }

    decodeToken(token: string) {
        return jwt.verify(token, this.JWT_SECRET_KEY) as { userId: string };
    }

    isRefreshTokenValid(refresh_token: string) {
        try {
            jwt.verify(refresh_token, this.REFRESH_JWT_SECRET_KEY);

            return true;
        } catch {
            return false;
        }
    }

    generateRefreshToken(userId: string) {
        return jwt.sign({ userId: userId }, this.REFRESH_JWT_SECRET_KEY, {
            expiresIn: '1y',
        });
    }
}
