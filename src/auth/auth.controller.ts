import {
    Body,
    Controller,
    Post,
    Headers,
    UnauthorizedException,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { AuthUseCases } from './auth.usecases';
import {
    LoginInputDto,
    LoginResponseDto,
    RefreshInputDto,
    RefreshResponseDto,
    VerifyResponseDto,
} from './auth.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authUseCases: AuthUseCases) {}

    @Post('/login')
    async create(@Body() data: LoginInputDto): Promise<LoginResponseDto> {
        return await this.authUseCases.login(data.email, data.password);
    }

    @Post('/refresh')
    @HttpCode(HttpStatus.OK)
    async refresh(@Body() data: RefreshInputDto): Promise<RefreshResponseDto> {
        return await this.authUseCases.refreshToken(data.token);
    }

    @Post('/verify')
    @HttpCode(HttpStatus.OK)
    async verify(
        @Headers('authorization') authorization?: string,
    ): Promise<VerifyResponseDto> {
        if (!authorization?.startsWith('Bearer ')) {
            throw new UnauthorizedException();
        }

        const token = authorization.replace('Bearer ', '').trim();

        return await this.authUseCases.validateToken(token);
    }
}
