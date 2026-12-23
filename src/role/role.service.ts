import { Injectable } from '@nestjs/common';
import { UserRole } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
@Injectable()
export class RoleService {

    constructor(private prisma: PrismaService){}

    async getRoles(){
        return UserRole
    }
}
