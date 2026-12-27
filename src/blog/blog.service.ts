import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContentType, PostStatus, PostType } from 'generated/prisma/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import { cleanHtml, dateFormater, prepareHtml } from 'src/utils/helpers';

@Injectable()
export class BlogService {
    constructor(
        private prisma: PrismaService,
        private config: ConfigService
    ){}

    async getBlogs(type: PostType){
        const data = await this.prisma.post.findMany({
            where:{
                postType: type,
                publishedAt: {
                    not: null
                }
            },
            select:{
                id: true,
                title: true,
                summary: true,
                slug: true,
                publishedAt: true,
                thumbnail: true,
                contentType: true,
                category: {
                    select:{
                        name: true
                    }
                },
            }
        })

        return data.length == 0? data : data.map(item =>(
            {
                id: item.id,
                title: item.title,
                summary: item.summary,
                slug: item.slug,
                publishedAt: item.publishedAt,
                thumbnail: `${process.env.R2_PUBLIC_URL}/${item.thumbnail}`,
                contentType: item.contentType,
                category: item.category.name
            }
        ))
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
                        publishedAt: {
                            not: null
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
                        thumbnail: true,
                        publishedAt: true,
                        contentType: true,
                        category: {
                            select:{
                                name: true
                            }
                        },
                        slug: true
                    }
                })


                return {
                    success: true,
                    post: {
                        id: post.id ,
                        title: post.title,
                        thumbnail: `${process.env.R2_PUBLIC_URL}/${post.thumbnail}`,
                        publishedAt: dateFormater(post.publishedAt!),
                        content: post.content,
                        views: post.views,
                        summary: post.summary,
                        category: post.category.name,
                        slug: post.slug
                    },
                    posts: posts.length === 0 ? posts : posts.map(post =>({
                        id: post.id ,
                        title: post.title,
                        thumbnail: `${process.env.R2_PUBLIC_URL}/${post.thumbnail}`,
                        contentType: post.contentType,
                        category: post.category.name,
                        slug: post.slug,
                        publishedAt: dateFormater(post.publishedAt!),
                    }))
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
