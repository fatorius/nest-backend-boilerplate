import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthModule } from '../auth/auth.module';
import { UsersUseCases } from './users.usecases';
import { UsersController } from './users.controller';

@Module({
    providers: [UsersService, UsersUseCases],
    imports: [forwardRef(() => AuthModule)],
    controllers: [UsersController],
    exports: [UsersService],
})
export class UsersModule {}
