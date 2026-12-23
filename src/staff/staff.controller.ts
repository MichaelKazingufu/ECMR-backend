import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { StaffService } from './staff.service';
import { CreateStaffDto, UpdateStaffDto } from './dto';
import { RolesGuard } from 'src/role/guard';
import { UserRole } from 'generated/prisma/enums';
import { AuthGuard } from 'src/auth/guard';
import { Roles } from 'src/role/decorator';

@Controller('api/staff')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  async getStaffs() {
    return this.staffService.getStaffs();
  }

  @Get(':id')
  async getStaffById(@Param('id') staffId: string) {
    return this.staffService.getStaffById(staffId);
  }

  @Post()
  async create(@Body() dto: CreateStaffDto) {
    return this.staffService.create(dto);
  }

  @Patch(':id')
  async update(
    @Param('id') staffId: string,
    @Body() dto: UpdateStaffDto,
  ) {
    return this.staffService.update(dto, staffId);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.staffService.delete(id);
  }
}
