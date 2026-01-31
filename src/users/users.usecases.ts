import { BadRequestException, Injectable } from '@nestjs/common';

import { validateNameEmailAndPassword } from './users.validators';
import { AuthService } from '../auth/auth.service';
import { UsersService } from './users.service';

@Injectable()
export class UsersUseCases {
    constructor(
        private authService: AuthService,
        private userService: UsersService,
    ) {}

    async register(nome: string, email: string, password: string) {
        validateNameEmailAndPassword(nome, email, password);

        if (await this.userService.checkUserExistsByEmail(email)) {
            throw new BadRequestException('Email já cadastrado');
        }

        const hashedPassword = this.authService.hashPassword(password);

        return await this.userService.createUser(
            nome,
            email,
            await hashedPassword,
        );
    }
}
