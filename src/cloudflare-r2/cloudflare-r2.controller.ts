import { Body, Controller, Get, HttpStatus, Param, Post, Res, UseGuards } from '@nestjs/common';
import { CloudflareR2Service } from './cloudflare-r2.service';
import { CreateRapportDto, PresignUrlDto } from './dto';
import { RapportService } from 'src/rapport/rapport.service';
import { Response } from 'express';
import { Roles } from 'src/role/decorator';
import { UserRole } from 'generated/prisma/enums';
import { AuthGuard } from 'src/auth/guard';
import { RolesGuard } from 'src/role/guard';

@Controller('api/cloudflare-r2')

export class CloudflareR2Controller {
  constructor(
    private readonly cloudflareR2Service: CloudflareR2Service,
    private readonly reportsService: RapportService
  ) {}

  @Post('presigned-url')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getPresignedUrl(
    @Body() dto: PresignUrlDto
  ) {
    return this.cloudflareR2Service.generatePresignedUrl(dto);
  }

  @Get(':id/download')
  async download(@Param ('id') id: string, @Res() res: Response) {
    const report = await this.reportsService.findById(id);

    if(report){

      const {downloadUrl} = await this.cloudflareR2Service.generateDownloadUrl(
        report.fileKey,
      );
  
      return res.status(HttpStatus.OK).json({ downloadUrl });
    }

  }

  @Post('rapports')
  async createRapport(@Body() dto: CreateRapportDto) {
    return this.cloudflareR2Service.createRapport(dto);
  }
}
