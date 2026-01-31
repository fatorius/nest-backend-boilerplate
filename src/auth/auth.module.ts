import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthUseCases } from './auth.usecases';
import { UsersModule } from '../users/users.module';
import { ConfigModule } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { LoginModule } from '../login/login.module';

@Module({
    providers: [AuthService, AuthUseCases],
    imports: [forwardRef(() => UsersModule), ConfigModule, LoginModule],
    exports: [AuthService],
    controllers: [AuthController],
})
export class AuthModule {}
