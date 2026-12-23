import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ChangeuserStatusDto, CreateUserDto, UpdateUserDataDto, UpdateUserRoleDto } from './dto';
import { conflictError, generatePassword, internalError, notfound} from 'src/utils/helpers';
import * as argon from 'argon2';
import { Prisma, UserRole } from 'generated/prisma/client';
import { EmailService } from 'src/email/email.service';
import { UserRepository } from './user.repository';

@Injectable()
export class UserService {
    constructor(
        private prisma: PrismaService,
        private emailService: EmailService,
        private userRepo: UserRepository
    ){}

    // get all users
    async getUsers(userId: string){
        try {
            const users = await this.userRepo.findAll(userId)

            return{
                success: true,
                users
            }
            
        } catch (error:any) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed fetching users'
            }
        }
    }

    // create normal users
    async create(dto: CreateUserDto){
        try {
            
            const fakePassword = generatePassword()
            const password = await argon.hash(fakePassword)
            const user = await this.userRepo.create(dto, password)

            if(user){
                // send the email to user
                const sendEmail = await this.emailService.
                    sendAccountCreationEmail(
                        user.email,
                        user.name,
                        fakePassword
                    )

                // then return result
                return{
                    success: true,
                    message: 'user created successfully'
                } 
            }
        } catch (error:any) {
            // return error.code === 'P2002'
            if(error instanceof HttpException) throw error

            // handles duplicate fields issue
            if(error.code === 'P2002'){

                conflictError(error)
            }

            internalError()
        }
    }

    // update user info
    async update(id: string, dto: UpdateUserDataDto){
        try {
            const data: Prisma.UserUpdateInput = {
                name: dto.name,
                email: dto.email,
                bio: dto.bio,
            };
            let hash: string | undefined

            if (dto.password) {
                hash = await argon.hash(dto.password);
            }

            const updatedUser = await this.userRepo.update(id, dto, hash)

            if(updatedUser){
                return{
                    success: true,
                    message: 'user information updated successfully'
                }
            }
            
        } catch (error:any) {
            if(error instanceof HttpException) throw error

            // handles duplicate fields issue
            if(error.code === 'P2002'){

                conflictError(error)
            }
            return{
                success: false,
                message: 'failed updating user'
            }
        }
    }

    // enable or disable user
    async changeUserStatus(userId: string){
        try {
            const user = await this.userRepo.findOne(userId, {
                isActive: true
            })

            if(!user) notfound()

            const updatedUser = await this.prisma.user.update({
                where:{
                    id: userId
                },
                data:{
                    isActive: !user?.isActive
                }
            })

            if(updatedUser){
                return{
                    success: true,
                    message: updatedUser.isActive? 'user enabled' : 'user disabled'
                }
            }
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed updating user'
            }
        }
    }

    // update user role
    async updateUserRole(id: string, dto: UpdateUserRoleDto){
        try {
            const updatedUser = await this.prisma.user.update({
                where:{id},
                data:{
                    role: dto.role
                }
            })

            if(updatedUser){
                return{
                    success: true,
                    message: 'user updated successfully'
                }
            }
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed updating user'
            }
        }
    } 
}
