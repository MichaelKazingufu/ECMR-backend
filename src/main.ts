import { APP_GUARD, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      "https://ecmr-front-vto9.vercel.app",
      "https://ecmr-front.vercel.app",
      "https://ecmr-front.mobilecarwashcd.com",
      "https://ecmr-admin.mobilecarwashcd.com"
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  app.use(cookieParser())

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    // exceptionFactory: (errors) =>{
    //   return new BadRequestException('Invalid Credentials')
    // }
  }))
  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();
