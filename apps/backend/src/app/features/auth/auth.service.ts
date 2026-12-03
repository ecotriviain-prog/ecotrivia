import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthResponse, User } from '@ecotrivia/shared-utility';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { MailService } from '../../mail/mail.service';
import { UsersService } from '../users/users.service';
import { AdminLoginService } from './admin-login.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
    private readonly adminLogin: AdminLoginService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    if (this.adminLogin.isAdminEmail(dto.email)) {
      throw new BadRequestException('This email is reserved. Use the admin sign-in instead.');
    }
    const user = await this.users.create({ ...dto, phone: `+91${dto.phone}` });
    await this.mail.sendWelcome(user);
    return this.issueToken(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.users.validateCredentials(dto.email, dto.password);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    return this.issueToken(user);
  }

  async verifyAdminCode(email: string, code: string): Promise<AuthResponse> {
    return this.issueToken(await this.adminLogin.verifyCode(email, code));
  }

  async issueToken(user: User): Promise<AuthResponse> {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return { accessToken: await this.jwt.signAsync(payload), user };
  }
}
