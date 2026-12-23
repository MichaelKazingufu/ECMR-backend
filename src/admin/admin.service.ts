import { HttpException, Injectable } from '@nestjs/common';
import { UpdateAdminDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { conflictError, dateFormater, notfound } from 'src/utils/helpers';

@Injectable()
export class AdminService {
    constructor(
        private prisma: PrismaService,
        private config: ConfigService
    ){}

    async getMe(userId: string){
        try {
            const admin = await this.prisma.user.findUnique({
                where:{
                    id: userId
                },
                select:{
                    id: true,
                    name: true,
                    email: true,
                    photoPath: true,
                    createdAt: true,
                    updatedAt: true,
                    isActive: true,
                    role: true 
                }
            })

            if(admin){

                return{
                    success: true,
                    user: {
                        id: admin.id,
                        name: admin.name,
                        email: admin.email,
                        photoPath: admin.photoPath !== null ? `${this.config.get('R2_PUBLIC_URL')}/${admin.photoPath}` : null,
                        createdAt: dateFormater(admin.createdAt),
                        updatedAt: dateFormater(admin.updatedAt),
                        isActive: admin.isActive,
                        role: admin.role 
                    }
                }
            }

            notfound()
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: "failed fetching"
            }
        }
    }

     // update client data
    async updateAdmin(userId: string, dto: UpdateAdminDto){
        try {
            const user = await this.prisma.user.update({
                where:{
                    id: userId
                },
                data:{
                    ...dto
                },
                select:{
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true,
                    updatedAt: true,
                    isActive: true,
                    role: true 
                }
            })

            if(user){
                return {
                    success: true,
                    message: 'information updated successfully',
                    user
                }
            }

            notfound()
            
        } catch (error: any) {
            if(error instanceof HttpException) throw error

            // handles duplicate fields issue
            if(error.code === 'P2002'){
                conflictError(error)
            }
        }
    }
}
