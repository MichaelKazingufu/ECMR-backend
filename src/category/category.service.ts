import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { dateFormater } from 'src/utils/helpers';

@Injectable()
export class CategoryService {
    constructor(
        private prisma: PrismaService
    ){}

    async getAll(){
        try {
            const categories = await this.prisma.category.findMany({
                select:{
                    id: true,
                    name: true,
                    posts: true,
                    createdAt: true
                }
            })

            return{
                success: true,
                categories : categories.map(item => ({
                    id: item.id,
                    name: item.name,
                    posts: item.posts.length,
                    createdAt: dateFormater(item.createdAt)
                }))
            }

        } catch (error: any) {
            return{
                success: false,
                message: 'failed creating category'
            }
        }
    }     
    async create(dto: CreateCategoryDto){
        try {
            const category = await this.prisma.category.create({
                data:{
                    ...dto
                },
                select:{
                    id: true,
                    name: true,
                    posts: true,
                    createdAt: true
                }
            })

            return{
                success: true,
                message: 'added new category',
                category : {
                    id: category.id,
                    name: category.name,
                    posts: category.posts.length,
                    createdAt: category.createdAt
                }
            }

        } catch (error: any) {
            return{
                success: false,
                message: 'failed creating category'
            }
        }
    }
}
