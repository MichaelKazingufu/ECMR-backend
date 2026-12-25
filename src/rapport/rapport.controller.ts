import { Controller, Get, UseGuards } from '@nestjs/common';
import { RapportService } from './rapport.service';
import { Roles } from 'src/role/decorator';
import { UserRole } from 'generated/prisma/enums';
import { AuthGuard } from 'src/auth/guard';
import { RolesGuard } from 'src/role/guard';

@Controller('api/rapports')
export class RapportController {
  constructor(private readonly rapportService: RapportService) {}

  @Get()
  getRapports() {
    return this.rapportService.getRapports();
  }
}
