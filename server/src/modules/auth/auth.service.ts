import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthService {
  async login(email: string, pass: string) {
    if (email !== 'admin@company.com' || pass !== 'password123') {
      throw new UnauthorizedException('Invalid Boss email or password credentials');
    }

    const accessToken = 'jwt_access_token_boss_2026_spec';
    const refreshToken = 'jwt_refresh_token_boss_2026_spec';

    return {
      user: {
        id: 'user_boss_01',
        email: 'admin@company.com',
        name: 'The Boss',
        role: 'BOSS',
      },
      accessToken,
      refreshToken,
      expiresIn: 900,
    };
  }

  async refreshToken(token: string) {
    if (!token) {
      throw new UnauthorizedException('Refresh token is required');
    }
    return {
      accessToken: 'jwt_access_token_boss_2026_refreshed',
      expiresIn: 900,
    };
  }
}
