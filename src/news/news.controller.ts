import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { NewsService } from './news.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { SendNewsletterDto } from './dto';
import { Roles } from 'src/role/decorator';
import { AuthGuard } from 'src/auth/guard';
import { RolesGuard } from 'src/role/guard';
import { UserRole } from 'generated/prisma/enums';

@Controller('api/news')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Post()
  create(@Body() createNewsDto: CreateNewsDto) {
    return this.newsService.create(createNewsDto);
  }

  @Get()
  findAll() {
    return this.newsService.getAll();
  }

  @Post('send')
  sendNewsletter(@Body() dto: SendNewsletterDto) {
    return this.newsService.sendNewsletter(dto);
  }
}
