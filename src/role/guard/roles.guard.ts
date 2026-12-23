import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { ROLES_KEY } from '../decorator/roles.decorator';
import { forbidden } from 'src/utils/helpers';
import { UserRole } from 'generated/prisma/enums';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<UserRole>(
            ROLES_KEY,
            [
                context.getHandler(),
                context.getClass()
            ]
        )

        // no roles required on this route
        if(!requiredRoles){
            return true
        }

        const request = context.switchToHttp().getRequest()

        const user = request.user
        if(!user){
            forbidden()
        }

        const hasRole = requiredRoles.includes(user.role)

        if(!hasRole){
            forbidden()
        }

        return true;
    }
}
