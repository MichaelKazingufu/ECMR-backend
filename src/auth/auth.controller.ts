import { Body, Controller, Get, HttpCode, HttpStatus, Post, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthUser } from './decorator/auth-user.decorator';
import { UserRole, type User } from 'generated/prisma/client';
import { AdminLoginDto } from './dto/admin-login.dto';
import { WebRefreshGuard } from './guard/web-refresh.guard';
import type { Response } from 'express';
import { AdminGuard } from './guard/admin.guard';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ForgotPasswordDto } from './dto';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from './guard';
import { RolesGuard } from 'src/role/guard';
import { Roles } from 'src/role/decorator';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService
  ) {}

  getSameSite(){
    return this.config.get("COOKIE_SAMESITE")
  }

  @Post('resetPassword')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  resetPassword(
    @Body() dto: ResetPasswordDto,
    @AuthUser('id') userId: string
  ){
    return this.authService.resetPassword(dto, userId)
  }

  @Post('forgotPassword')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto)
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @Get('me')
  getMe(@AuthUser() user: User){
    if(user){
      return{
        success: true,
        user
      }
    }

    return{
        success: false
      }
  }

  // function handler for admin login
  @Post('admin')
  async login(
    @Body() dto: AdminLoginDto,
    @Res({passthrough: true}) res: Response
  ){

    const data = await this.authService.login(dto)

    res.cookie('accessToken', data?.accessToken,{
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: this.getSameSite(),
      domain: `.${this.config.get('DOMAINE_NAME')}`,
      maxAge: 15 * 60 * 1000,
    })

    res.cookie('refreshToken', data?.refreshToken,{
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: this.getSameSite(),
      domain: `.${this.config.get('DOMAINE_NAME')}`,
      maxAge: 7 * 24 * 60 * 60 * 1000
    })

    return {
      success: true,
      user: data?.user
    }

  }

  // this endpoint help verify and refresh the accesstoken with the refresh token
  @UseGuards(WebRefreshGuard)
  @Post('admin/refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @AuthUser() user: User,
    @Res({passthrough: true}) res: Response
  ){
    const data = await this.authService.refresh(user)

    res.cookie('accessToken', data?.accessToken,{
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: this.getSameSite(),
      domain: `.${this.config.get('DOMAINE_NAME')}`,
      maxAge: 15 * 60 * 1000,
    })

    res.cookie('refreshToken', data?.refreshToken,{
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: this.getSameSite(),
      domain: `.${this.config.get('DOMAINE_NAME')}`,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    return {
      "success": true
    }
  }

  // handles client logout endpoint
  @Post('admin/logout')
  @HttpCode(HttpStatus.OK)
  logout(
    @Res({passthrough: true}) res: Response
  ){
    res.clearCookie('accessToken',{
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: this.getSameSite(),
    })

    res.clearCookie('refreshToken',{
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: this.getSameSite(),
    })

    return {
      success: true,
      message: 'logged out successfully!'
    }
  }

  

}
