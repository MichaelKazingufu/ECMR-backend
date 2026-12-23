import { Module } from '@nestjs/common';
import { NewsService } from './news.service';
import { NewsController } from './news.controller';
import { EmailService } from 'src/email/email.service';

@Module({
  controllers: [NewsController],
  providers: [NewsService,EmailService],
})
export class NewsModule {}
