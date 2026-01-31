import { Injectable } from '@nestjs/common';
import prisma from '../../lib/prisma/prisma';

@Injectable()
export class UsersService {
    constructor() {}

    async getUserById(userId: string) {
        return await prisma.user.findUniqueOrThrow({
            where: {
                id: userId,
            },
        });
    }

    async getUserByEmail(email: string) {
        return await prisma.user.findUnique({ where: { email: email } });
    }

    async checkUserExistsByEmail(email: string) {
        return (
            (await prisma.user.findUnique({ where: { email: email } })) !== null
        );
    }

    async createUser(nome: string, email: string, password: string) {
        return await prisma.user.create({
            data: {
                nome: nome,
                email: email,
                password: password,
            },
        });
    }
}
