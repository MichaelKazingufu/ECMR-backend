import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { ChangeuserStatusDto, CreateUserDto, UpdateUserDataDto, UpdateUserRoleDto } from './dto';
import { AdminGuard } from 'src/auth/guard/admin.guard';
import { AuthUser } from 'src/auth/decorator/auth-user.decorator';
import { AuthGuard } from 'src/auth/guard';
import { RolesGuard } from 'src/role/guard';
import { UserRole } from 'generated/prisma/enums';
import { Roles } from 'src/role/decorator';


@Controller('api/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getAllUsers(
    @AuthUser('id') userId: string
  ) {
    return this.userService.getUsers(userId);
  }

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  async create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDataDto,
  ) {
    return this.userService.update(id, dto);
  }

  @Patch(':id/status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  async changeUserStatus(
    @Param('id') id: string
  ) {
    return this.userService.changeUserStatus(id);
  }

  @Patch('role/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  async updateUserRole(
      @Param('id') id: string,
      @Body() dto: UpdateUserRoleDto
    ) {
    return this.userService.updateUserRole(id, dto);
  }
}
