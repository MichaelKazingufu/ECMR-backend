import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateStaffDto, UpdateStaffDto } from './dto';
import { conflictError, dateFormater, generatePassword, internalError, notfound } from 'src/utils/helpers';
import { UserRole } from 'generated/prisma/enums';
import * as argon from 'argon2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StaffService {
    constructor(
        private prisma: PrismaService,
        private config: ConfigService
    ){}

    async getStaffs(){
        try {
            const data =  await this.prisma.staff.findMany()

            return data.map(item =>({
                id: item.id,
                name: item.name,
                poste: item.poste,
                isActive: item.isActive,
                photoPath: `${this.config.get('R2_PUBLIC_URL')}/${item.photoPath}`,
                createdAt: dateFormater(item.createdAt), 
                updatedAt: dateFormater(item.updatedAt), 
            }))
            
        } catch (error) {
            return{
                success: false,
                message: "failed fetching staff "
            }
        }
    }

    async getStaffById(staffId :string){
        try {
            const staff =  await this.prisma.staff.findUnique({
                where:{
                    id: staffId
                }
            })

            if(staff){
                return {
                    ...staff,
                    photoPath: `${this.config.get('R2_PUBLIC_URL')}/${staff.photoPath}`,
                    fileKey: staff.photoPath
                }
            }

            notfound()
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            internalError()
        }
    }



    async create(dto: CreateStaffDto){
        try {

            await this.prisma.staff.create({
                data:{
                    ...dto
                }
            })

            return{
                success: true,
                message: 'staff member created'
            }
            
            
        } catch (error:any) {
            console.log(error)

            if(error.code === 'P2002'){

                conflictError(error)
            }

            return{
                success: false,
                message: 'failed creating staff'
            }
        }
    }

    async update(dto: UpdateStaffDto, staffId: string){
        try {
            const user = await this.prisma.staff.update({
                where:{
                    id: staffId
                },
                data:{
                    ...dto
                }
            })

            return{
                success: true,
                message: 'user updated successfully'
            }
            
        } catch (error: any) {

            if(error.code === 'P2002'){

                conflictError(error)
            }

            internalError()
        }
    }

    async delete(staffId: string){
        try {
            const staff = await this.prisma.staff.findUnique({
                where:{
                    id: staffId
                }
            }) 

            if(!staff) notfound()

            const user = await this.prisma.staff.update({
                where:{
                    id: staffId
                },
                data:{
                    isActive: !staff?.isActive
                }
            })

            return{
                success: true,
                message: user.isActive? 'user is back':'user archived successfully'
            }
            
        } catch (error: any) {
            if(error instanceof HttpException) throw error

            return{
                success: false,
                message: "failed operation"
            }
        }
    }

}
