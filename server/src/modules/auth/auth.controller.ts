import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Boss login to platform' })
  async login(@Body() body: any) {
    const data = await this.authService.login(body.email, body.password);
    return {
      message: 'Login successful',
      data,
    };
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh JWT access token' })
  async refresh(@Body() body: any) {
    const data = await this.authService.refreshToken(body.refreshToken);
    return {
      message: 'Token refreshed',
      data,
    };
  }
}
