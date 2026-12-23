import { Module } from '@nestjs/common';
import { CloudflareR2Service } from './cloudflare-r2.service';
import { CloudflareR2Controller } from './cloudflare-r2.controller';
import { RapportService } from 'src/rapport/rapport.service';

@Module({
  controllers: [CloudflareR2Controller],
  providers: [CloudflareR2Service, RapportService],
})
export class CloudflareR2Module {}
