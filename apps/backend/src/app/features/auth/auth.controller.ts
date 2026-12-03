import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UsersService } from '../users/users.service';
import { AdminLoginService } from './admin-login.service';
import { AuthService } from './auth.service';
import { RequestAdminCodeDto, VerifyAdminCodeDto } from './dto/admin-code.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly users: UsersService,
    private readonly adminLogin: AdminLoginService,
  ) {}

  /** Step 1 of admin sign-in: email a one-time code (allow-listed emails only). */
  @Post('admin/code')
  @HttpCode(200)
  requestAdminCode(@Body() dto: RequestAdminCodeDto) {
    return this.adminLogin.requestCode(dto.email);
  }

  /** Step 2: exchange the code for an admin access token. */
  @Post('admin/verify')
  @HttpCode(200)
  verifyAdminCode(@Body() dto: VerifyAdminCodeDto) {
    return this.auth.verifyAdminCode(dto.email, dto.code);
  }

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: JwtPayload) {
    return this.users.findById(user.sub);
  }
}
