import { Body, Controller, Post } from '@nestjs/common';
import { UsersUseCases } from './users.usecases';
import { CreateUsersDto } from './users.dto';
import { User } from '@prisma/client';

@Controller('users')
export class UsersController {
    constructor(private readonly userUseCases: UsersUseCases) {}

    @Post('/register')
    async create(@Body() data: CreateUsersDto): Promise<User> {
        return await this.userUseCases.register(
            data.nome,
            data.email,
            data.password,
        );
    }
}
