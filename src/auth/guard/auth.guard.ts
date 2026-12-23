
import {
  CanActivate,
  ExecutionContext,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import { unauthorized } from 'src/utils/helpers';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
    private prisma: PrismaService
) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
        unauthorized('INVALID_TOKEN');
    }
    try {
        // 💡 Here the JWT secret key that's used for verifying the payload 
        // is the key that was passsed in the JwtModule
        const payload = await this.jwtService.verifyAsync(token, {
            secret: this.config.get("JWT_ACCESS_SECRET")
        });

      // 💡 We're assigning the payload to the request object here
      // so that we can access it in our route handlers
        const user = await this.prisma.user.findUnique({
            where:{
                id: payload.sub
                },
            });
        if (!user) {
          unauthorized();
        }
        request['user'] = user;

    } catch(error) {
        if(error instanceof HttpException) throw error
        unauthorized('INVALID_TOKEN')
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {

    // cookie
    return request.cookies?.accessToken
  }
}
