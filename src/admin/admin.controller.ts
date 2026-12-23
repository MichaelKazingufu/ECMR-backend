import { Body, Controller, Get, Patch, Query, UseGuards, Res, Req, Post } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AuthUser } from 'src/auth/decorator/auth-user.decorator';
import { UpdateAdminDto } from './dto';
import { AdminGuard } from 'src/auth/guard/admin.guard';
import * as argon from 'argon2';
import { Response } from 'express';
import { AuthGuard } from 'src/auth/guard';
import { UserRole } from 'generated/prisma/enums';
import { RolesGuard } from 'src/role/guard';
import { Roles } from 'src/role/decorator';

@Controller('api/admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('me')
  getme(@AuthUser('id') userId: string){
    return this.adminService.getMe(userId)
  }

  @Patch()
  upateAdmin(
    @AuthUser('id') userId: string,
    @Body() dto: UpdateAdminDto
  ){
    return this.adminService.updateAdmin(userId, dto)
  }
}
