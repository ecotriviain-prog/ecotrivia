import { Global, Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { ClerkAuthService } from './clerk-auth.service';

/** Global so AuthGuard / OptionalAuthGuard can inject ClerkAuthService anywhere. */
@Global()
@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [ClerkAuthService],
  exports: [ClerkAuthService],
})
export class AuthModule {}
