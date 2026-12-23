import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContentType, PostStatus } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import { cleanHtml, dateFormater, prepareHtml } from 'src/utils/helpers';

@Injectable()
export class BlogService {
    constructor(
        private prisma: PrismaService,
        private config: ConfigService
    ){}

    async getHomeBlogs(){
        try {
            const [
                teams,
                activities,
                posts
            ] = await Promise.all([
                this.prisma.staff.findMany({
                    where:{
                        isActive: true
                    }
                }),
    
                this.prisma.post.findMany({
                    where:{
                        status: PostStatus.PUBLISHED,
                        contentType: ContentType.VIDEO
                    },
                    take: 4
                }),
    
                this.prisma.post.findMany({
                    where:{
                        status: PostStatus.PUBLISHED,
                        contentType: {
                            not: ContentType.VIDEO
                        }
                    },
                    orderBy:{
                        createdAt: 'desc'
                    },
                    select:{
                        id: true,
                        title: true,
                        thumbnail: true,
                        summary: true,
                        slug: true,
                    },
                    take: 4
                })
            ])

            return {
                teams,
                activities,
                posts 
            }
        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch posts'
            }
        }
    }
    async getInternalPosts(){
        try {
            const posts = await this.prisma.post.findMany({
                where:{
                    status: PostStatus.PUBLISHED
                },
                orderBy:{
                    createdAt: 'desc'
                },
                include:{
                    category: true,
                }
            })
            return {
                success: true,
                posts: posts? posts.map(item => ({
                    id: item.id ,
                    title: item.title,
                    thumbnail: item.thumbnail,
                    publishedAt: dateFormater(item.publishedAt!),
                    slug: item.slug,
                    views: item.views,
                    category: item.category.name,
                })): []
            }
        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch posts'
            }
        }
    }

    async getPressePosts(){
        try {
            const posts = await this.prisma.post.findMany({
                where:{
                    status: PostStatus.PUBLISHED,
                },
                orderBy:{
                    createdAt: 'desc'
                },
                include:{
                    category: true,
                }
            })
            return {
                success: true,
                posts: posts? posts.map(item => ({
                    id: item.id ,
                    title: item.title,
                    thumbnail: item.thumbnail,
                    publishedAt: dateFormater(item.publishedAt!),
                    slug: item.slug,
                    views: item.views,
                    category: item.category.name,
                })): []
            }
        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch posts'
            }
        }
    }

    async getSingleBlog(postId: string, visitorId: string){
        try {
            const post = await this.prisma.post.findUnique({
                where:{
                    id: postId
                },
                include:{
                    category: true,
                }
            })

            if(post){

                if(visitorId){

                    const existingView = await this.prisma.postView.findFirst({
                        where:{
                            postId: post.id,
                            visitorId,
                            createdAt:{
                                gte: new Date(Date.now() - 24*60*60*1000)
                            } 
                        }
                    })
    
                    if(!existingView){
                        const transaction = await this.prisma.$transaction(async (tx)=>{
                            await tx.postView.create({
                                data:{
                                    postId,
                                    visitorId
                                }
                            })
    
                            await tx.post.update({
                                where:{
                                    id: postId
                                },
                                data:{
                                    views:{
                                        increment: 1
                                    }
                                }
                            })
                        })
                    }
                }

                const posts = await this.prisma.post.findMany({
                    where:{
                        status: PostStatus.PUBLISHED,
                        contentType: {
                            not: ContentType.VIDEO
                        },
                        id:{
                            not: post.id
                        }
                    },
                    orderBy:{
                        createdAt: 'desc'
                    },
                    select:{
                        id: true,
                        title: true,
                        slug: true,
                        summary: true,
                        thumbnail: true,
                        publishedAt: true,
                        views: true,
                    }
                })


                return {
                    success: true,
                    post: {
                        id: post.id ,
                        title: post.title,
                        thumbnail: post.thumbnail,
                        publishedAt: dateFormater(post.publishedAt!),
                        content: post.content,
                        views: post.views,
                        summary: post.summary,
                        category: post.category.name,
                        slug: post.slug
                    },
                    posts 
                }
            }

        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch posts'
            }
        }
    }

    async getVideoPosts(){
        try {
            const posts = await this.prisma.post.findMany({
                where:{
                    status: PostStatus.PUBLISHED,
                    contentType: ContentType.VIDEO
                },
                orderBy:{
                    createdAt: 'desc'
                },
                include:{
                    category: true,
                }
            })
            return {
                success: true,
                posts: posts? posts.map(item => ({
                    id: item.id ,
                    title: item.title,
                    thumbnail: `${this.config.get('R2_PUBLIC_URL')}/${item.thumbnail}`,
                    publishedAt: dateFormater(item.publishedAt!),
                    slug: item.slug,
                    views: item.views,
                    category: item.category.name,
                })): []
            }
        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch posts'
            }
        }
    }

    async getVideoSingleBlog(postId: string, visitorId: string){
        try {
            const post = await this.prisma.post.findUnique({
                where:{
                    id: postId
                },
                include:{
                    category: true,
                }
            })

            if(post){

                if(visitorId){

                    const existingView = await this.prisma.postView.findFirst({
                        where:{
                            postId: post.id,
                            visitorId,
                            createdAt:{
                                gte: new Date(Date.now() - 24*60*60*1000)
                            } 
                        }
                    })
    
                    if(!existingView){
                        const transaction = await this.prisma.$transaction(async (tx)=>{
                            await tx.postView.create({
                                data:{
                                    postId,
                                    visitorId
                                }
                            })
    
                            await tx.post.update({
                                where:{
                                    id: postId
                                },
                                data:{
                                    views:{
                                        increment: 1
                                    }
                                }
                            })
                        })
                    }
                }

                const posts = await this.prisma.post.findMany({
                    where:{
                        status: PostStatus.PUBLISHED,
                        id:{
                            not: post.id
                        }
                    },
                    orderBy:{
                        createdAt: 'desc'
                    },
                    select:{
                        id: true,
                        title: true,
                        slug: true,
                        summary: true,
                        thumbnail: true,
                        publishedAt: true,
                        views: true,
                        category: true
                    },
                })


                return {
                    success: true,
                    post: {
                        id: post.id ,
                        title: post.title,
                        thumbnail: `${this.config.get('R2_PUBLIC_URL')}/${post.thumbnail}`,
                        publishedAt: dateFormater(post.publishedAt!),
                        content: post.content,
                        views: post.views,
                        summary: post.summary,
                        category: post.category.name,
                        slug: post.slug,
                    },
                    posts 
                }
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
