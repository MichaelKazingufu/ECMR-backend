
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
import * as argon from 'argon2';

@Injectable()
export class WebRefreshGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
    private prisma: PrismaService
) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = request.cookies?.refreshToken
    
    
    if (!token) {
        throw new UnauthorizedException();
    }
    try {
        // 💡 Here the JWT secret key that's used for verifying the payload 
        // is the key that was passsed in the JwtModule
        const payload = await this.jwtService.verifyAsync(token, {
            secret: this.config.get("JWT_REFRESH_SECRET")
        });
        const user = await this.prisma.user.findUnique({
            where:{
                id: payload.sub
            },
        });
            
        if (!user) {
           unauthorized();
        }

        if(user?.refreshToken){

            // verify if hashed refresh token and token received in request matches
            const refreshMatch = await argon.verify(user.refreshToken, token)
            console.log('refreshMatch', refreshMatch)
            console.log('guard', user.refreshToken)

            if(!refreshMatch){
                unauthorized();
            }
             // 💡 We're assigning the payload to the request object here
            // so that we can access it in our route handlers
            request['user'] = user;

            return true

        }

        unauthorized()


    } catch(error) {
        if(error instanceof HttpException) throw error
        unauthorized()
    }
    
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
