import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { RoleService } from './role.service';
import { Roles } from './decorator';
import { UserRole } from 'generated/prisma/enums';
import { AuthGuard } from 'src/auth/guard';
import { RolesGuard } from './guard';

@Controller('api/roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @Get()
  getRoles(){
    return this.roleService.getRoles()
  }

}
