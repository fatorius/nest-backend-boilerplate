import { Injectable } from '@nestjs/common';
import prisma from '../../lib/prisma/prisma';

@Injectable()
export class LoginService {
    async getLoginByRefreshToken(refreshToken: string) {
        return await prisma.login.findUniqueOrThrow({
            where: {
                refresh_token: refreshToken,
            },
        });
    }
}
