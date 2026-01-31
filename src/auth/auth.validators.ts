import { BadRequestException } from '@nestjs/common';

export function validateEmailAndPassword(email: string, password: string) {
    if (!email) throw new BadRequestException('Email inválido');
    if (!password) throw new BadRequestException('Senha inválida');
    if (!/\S+@\S+\.\S+/.test(email))
        throw new BadRequestException('Email inválido');
}
