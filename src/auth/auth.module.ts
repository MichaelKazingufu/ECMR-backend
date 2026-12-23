import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from 'src/prisma/prisma.module';
import { EmailModule } from 'src/email/email.module';

@Module({
  imports:[
    JwtModule.register({
      global: true
    }),
    EmailModule
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
