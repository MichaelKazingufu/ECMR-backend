import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AuthGuard } from 'src/auth/guard';
import { RolesGuard } from 'src/role/guard';
import { UserRole } from 'generated/prisma/enums';
import { Roles } from 'src/role/decorator';

@Controller('api/dashboard')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  findAll(){
    return this.dashboardService.getData()
  }
}
