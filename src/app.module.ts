import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { PostModule } from './post/post.module';
import { UserModule } from './user/user.module';
import { StaffModule } from './staff/staff.module';
import { CategoryModule } from './category/category.module';
import { NewsModule } from './news/news.module';
import { BlogModule } from './blog/blog.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { RapportModule } from './rapport/rapport.module';
import { CloudflareR2Module } from './cloudflare-r2/cloudflare-r2.module';
import { AdminModule } from './admin/admin.module';
import { EmailModule } from './email/email.module';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 100,
        },
      ],
    }),
    ConfigModule.forRoot({
      isGlobal: true
    }),
    PrismaModule, 
    AuthModule, 
    PostModule, 
    UserModule, 
    StaffModule, 
    CategoryModule, 
    NewsModule, 
    BlogModule,
    DashboardModule,
    RapportModule,
    CloudflareR2Module,
    AdminModule,
    EmailModule
  ],
  // providers:[
  //   {
  //     provide: APP_GUARD,
  //     useClass: ThrottlerGuard
  //   }
  // ]
})
export class AppModule {}
