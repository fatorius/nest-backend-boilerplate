import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { StorageModule } from './storage/storage.module';
import { ConfigModule } from '@nestjs/config';
import { LoginService } from './login/login.service';
import { LoginModule } from './login/login.module';

@Module({
    imports: [
        AuthModule,
        UsersModule,
        StorageModule,
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),
        LoginModule,
    ],
    providers: [LoginService],
})
export class AppModule {}
