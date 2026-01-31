import { IsEmail, IsString } from 'class-validator';
import { IsNotEmpty } from 'class-validator';

export class CreateUsersDto {
    @IsString()
    @IsNotEmpty()
    nome: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}
