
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
import { UserRole } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import { forbidden, unauthorized } from 'src/utils/helpers';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
    private prisma: PrismaService
) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = request.cookies?.accessToken;
    if (!token) {
        throw new UnauthorizedException('INVALID_TOKEN');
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
          select:{
            id: true,
            name: true,
            email: true,
            photoPath: true,
            role: true
          }
        });
        if (!user) {
           unauthorized();
        }
        
        if(user.role !== UserRole.ADMIN) forbidden('Access denied')

        request['user'] = user;

        true

    } catch(error) {
        
        if(error instanceof HttpException) throw error
        unauthorized('INVALID_TOKEN')
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
