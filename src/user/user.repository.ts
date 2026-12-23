import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ChangeuserStatusDto, CreateUserDto, UpdateUserDataDto, UpdateUserRoleDto } from './dto';
import { conflictError, generatePassword, internalError, notfound} from 'src/utils/helpers';
import * as argon from 'argon2';
import { Prisma, UserRole } from 'generated/prisma/client';
import { EmailService } from 'src/email/email.service';

@Injectable()
export class UserRepository {
    constructor(
        private prisma: PrismaService,
        private emailService: EmailService
    ){}

    // get all users
    async findAll(
        userId: string,
        select?: Prisma.UserSelect
    ){
        return await this.prisma.user.findMany({
            where:{
                id:{
                    not: userId
                },
                role: {
                    not: UserRole.USER
                }
            },
            select:{
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                isActive: true
            }
        })
    }

    // create normal users
    async findOne(
        id: string,
        select?: Prisma.UserSelect
    ) {
        return this.prisma.user.findUnique({
            where: { id },
            select: select ?? {
                id: true,
                name: true,
                email: true,
                bio: true,
                photoPath: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }

    // create normal users
    async create(dto: CreateUserDto, password: string){
        return await this.prisma.user.create({
            data:{
                name: dto.name,
                email: dto.email,
                password,
                role: UserRole.ADMIN,
            }
        })
    }

    // update user info
    async update(id: string, dto: UpdateUserDataDto, hash?: string) {
        const data: Prisma.UserUpdateInput = {};

        if (dto.name !== undefined) {
            data.name = dto.name;
        }

        if (dto.email !== undefined) {
            data.email = dto.email;
        }

        if (dto.bio !== undefined) {
            data.bio = dto.bio;
        }

        if (dto.role !== undefined) {
            data.role = dto.role;
        }

        return this.prisma.user.update({
            where: { id },
            data,
        });
    }
}
