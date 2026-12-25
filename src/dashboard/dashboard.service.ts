import { HttpException, Injectable } from '@nestjs/common';
import { ContentType, PostStatus, PostType, UserRole } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(
        private prisma: PrismaService
    ){}

    async getData(){
        try {

            const [
                totalUsers,
                admins,
                stories,
                news,
                videoPosts,
                reports,
                categories,
                subscribers
            ] = await Promise.all([

                this.prisma.user.count(),

                this.prisma.user.count({
                    where:{
                        role: UserRole.ADMIN,
                        isActive: true
                    }
                }),
                this.prisma.post.count({
                    where:{
                        postType: PostType.HISTOIRE,
                        status: PostStatus.PUBLISHED,
                    }
                }),
                this.prisma.post.count({
                    where:{
                        postType: PostType.ACTUALITE,
                        status: PostStatus.PUBLISHED,
                    }
                }),
                this.prisma.post.count({
                    where:{
                        status: PostStatus.PUBLISHED,
                        contentType: ContentType.VIDEO
                    }
                }),
                this.prisma.rapport.count(),
                this.prisma.category.count(),
                this.prisma.newsletterSubscriber.count(),

            ])

            return {
                totalUsers,
                admins,
                stories,
                news,
                videoPosts,
                reports,
                categories,
                subscribers
            }
        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch posts'
            }
        }
    }
}
