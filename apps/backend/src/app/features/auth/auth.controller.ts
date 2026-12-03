import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { UsersService } from '../users/users.service';
import { ClerkAuthService } from './clerk-auth.service';
import { AdminEmailDto } from './dto/admin-email.dto';

/** Sign-in itself happens in the browser with Clerk; these endpoints only bridge to our DB. */
@Controller('auth')
export class AuthController {
  constructor(
    private readonly clerk: ClerkAuthService,
    private readonly users: UsersService,
  ) {}

  /** Admin sign-in step 0: 403 unless the email is allow-listed. */
  @Post('admin/prepare')
  @HttpCode(200)
  prepareAdmin(@Body() dto: AdminEmailDto) {
    return this.clerk.prepareAdmin(dto.email);
  }

  /** The signed-in user (created in ingestdb.users on first call). */
  @Get('me')
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user: AuthUser) {
    await this.users.touchLogin(user.sub);
    return this.users.findById(user.sub);
  }

  /** Re-copies name / email / phone from Clerk, e.g. right after sign-up. */
  @Post('sync')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async sync(@CurrentUser() user: AuthUser) {
    await this.clerk.sync(user.clerkUserId);
    return this.users.findById(user.sub);
  }
}
