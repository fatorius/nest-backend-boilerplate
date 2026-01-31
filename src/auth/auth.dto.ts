import { IsEmail, IsString } from 'class-validator';
import { IsNotEmpty } from 'class-validator';

export class LoginInputDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}

export class LoginResponseDto {
    email: string;
    id: string;
    token: string;
    refreshToken: string;
}

export class VerifyResponseDto {
    userId: string;
}

export class RefreshInputDto {
    @IsString()
    @IsNotEmpty()
    token: string;
}

export class RefreshResponseDto {
    token: string;
}
