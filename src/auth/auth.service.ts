import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginResult, User, login, verifyToken } from './mock-auth.util';

@Injectable()
export class AuthService {
  async login(email: string, password: string): Promise<LoginResult> {
    try {
      return await login(email, password);
    } catch {
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  verifyToken(token: string): Promise<User> {
    return verifyToken(token);
  }
}
