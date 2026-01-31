import { BadRequestException } from '@nestjs/common';

export function validateNameEmailAndPassword(
    name: string,
    email: string,
    password: string,
) {
    if (!name || name.length < 3)
        throw new BadRequestException('Nome inválido');
    if (!email) throw new BadRequestException('Email inválido');
    if (!password) throw new BadRequestException('Senha inválida');
    if (!/\S+@\S+\.\S+/.test(email))
        throw new BadRequestException('Email inválido');
}
