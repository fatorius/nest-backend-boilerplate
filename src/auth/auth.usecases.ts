import {
    BadRequestException,
    forwardRef,
    Inject,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { validateEmailAndPassword } from './auth.validators';
import { UsersService } from '../users/users.service';
import { LoginService } from '../login/login.service';

@Injectable()
export class AuthUseCases {
    constructor(
        private authService: AuthService,
        @Inject(forwardRef(() => UsersService))
        private userService: UsersService,
        private loginService: LoginService,
    ) {}

    async login(email: string, password: string) {
        validateEmailAndPassword(email, password);

        const user = await this.userService.getUserByEmail(email);

        if (user === null) {
            throw new BadRequestException('Email inválido');
        }

        const isPasswordValid = this.authService.comparePassword(
            password,
            user.password,
        );

        if (!isPasswordValid) {
            throw new BadRequestException('Senha incorreta');
        }

        const refreshToken = this.authService.generateRefreshToken(user.id);
        const authToken = this.authService.generateJwt(user.id);

        await this.authService.createLogin(user.id, refreshToken);

        return {
            email: user.email,
            id: user.id,
            token: authToken,
            refreshToken: refreshToken,
        };
    }

    async validateToken(token?: string) {
        if (!token) {
            throw new UnauthorizedException();
        }

        try {
            const payload = this.authService.decodeToken(token);

            await this.userService.getUserById(payload.userId);

            return payload;
        } catch {
            throw new UnauthorizedException();
        }
    }

    async refreshToken(refreshToken?: string) {
        try {
            if (!refreshToken) {
                throw new BadRequestException();
            }

            if (!this.authService.isRefreshTokenValid(refreshToken)) {
                throw new UnauthorizedException();
            }

            const login =
                await this.loginService.getLoginByRefreshToken(refreshToken);

            const newToken = this.authService.generateJwt(login.user_id);

            return {
                token: newToken,
            };
        } catch {
            throw new UnauthorizedException();
        }
    }
}
