import { HttpException, Injectable } from '@nestjs/common';
import { ContentType, PostStatus, PostType} from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { badRequest, dateFormater, forbidden, generateSummary, notfound } from 'src/utils/helpers';
import { CreatePostDto, UpdatePostDto } from './dto';
import slugify from "slugify";

@Injectable()
export class PostService {
    constructor(
        private prisma: PrismaService,
    ){}

    /**
     * Fetch all posts from the database.
     */
    async getPosts(id: PostType){
        try {
            const posts = await this.prisma.post.findMany({
                where:{
                    postType: id
                },
                select:{
                    id: true,
                    title: true,
                    status: true,
                    views: true,
                    createdAt: true,
                    publishedAt: true
                },
                orderBy:{
                    createdAt: 'desc'
                }
            })
            
            return {
                success: true,
                posts: posts.map(post => ({
                    id: post.id,
                    title: post.title,
                    status: post.status,
                    views: post.views,
                    createdAt: dateFormater(post.createdAt),
                    publishedAt: post.publishedAt ? dateFormater(post.publishedAt) : ''
                }))
            }
        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch posts'
            }
        }
    }

    /**
     * Fetch one post by id and increment its view count for a new visitor within 24 hours.
     */
    async getPostById(postId: string){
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
                // fecth all categories
                const categories = await this.prisma.category.findMany()

                return {
                    success: true,
                    post : {
                        id: post.id,
                        title: post.title,
                        category: post.category,
                        categories,
                        status: post.status,
                        contentType: post.contentType,
                        content: post.content,
                    }
                }
            }
            notfound()
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            return {
                success: false,
                message: 'failed to fetch post'
            }
        }
    }

    /**
     * Create a new post and attach related images or video content.
     */
    async create(dto: CreatePostDto){
        try {
            // first fecth for the category and throw error if not exist
            const category = await this.prisma.category.findUnique({
                where:{
                    id: dto.categoryId
                }
            })

            if(!category) return notfound('category')  

            const slug = slugify(dto.title, 
                {
                    lower: true,
                    strict: true,
                    trim: true,
                })

            const summary = generateSummary(dto.content)

            // first create the post
            const post = await this.prisma.post.create({
                data:{
                    title: dto.title,
                    content: dto.content,
                    thumbnail: dto.thumbnail,
                    slug,
                    summary,
                    contentType: dto.contentType,
                    postType: dto.postType,
                    categoryId: category.id,
                },
                select:{
                    id: true,
                    status: true
                }
            })

            return{
                success: true,
                message: 'post created successfully',
                post
            }
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed creating a post'
            }
        }
    }

    /**
     * Publish a draft post after review.
     */
    async publish(postId: string, dto:UpdatePostDto){
        try {
            const post = await this.prisma.post.findUnique({
                where:{
                    id: postId
                }

            })

            // first fecth for the category and throw error if not exist
            const category = await this.prisma.category.findUnique({
                where:{
                    id: dto.categoryId
                }
            })

            if(!category) return notfound('category')
                
            if(post){

                if(post.status !== PostStatus.DRAFT) forbidden()
                
                const slug = dto.title? slugify(dto.title, 
                    {
                        lower: true,
                        strict: true,
                        trim: true,
                    }) : undefined

                const summary = dto.content ? generateSummary(dto.content) : undefined  

                const updatedPost = await this.prisma.post.update({
                    where:{
                        id: post.id
                    },
                    data:{
                        title: dto.title,
                        content: dto.content,
                        contentType: dto.contentType,
                        slug,
                        summary,
                        categoryId: category.id,
                        status: PostStatus.PUBLISHED,
                        publishedAt: new Date()
                    }
                }) 

                return{
                    success: true,
                    message: "the post has been published",
                    post: updatedPost
                }
    
            }

            notfound()

        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed publishing the post'
            }
        }
    }

    /**
     * Archive a published post.
     */
    async archive(postId: string){
        try {
            const post = await this.prisma.post.findUnique({
                where:{
                    id: postId
                },
                select:{
                    id: true,
                    status: true,
                }

            })

            if(post){

                if(post.status !== PostStatus.PUBLISHED) forbidden()
    
                const updatedPost = await this.prisma.post.update({
                    where:{
                        id: post.id
                    },
                    data:{
                        status: PostStatus.ARCHIVED
                    }
                })  
                
                return{
                    success: true,
                    message: "the post has been archived",
                    post: updatedPost
                }
            }

            notfound()

        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed publishing the post'
            }
        }
    }

    /**
     * Update an existing post with the provided fields.
     */
    async update(postId: string, dto: UpdatePostDto){
        try {
            // first fecth for the category and throw error if not exist
            const category = await this.prisma.category.findUnique({
                where:{
                    id: dto.categoryId
                }
            })

            if(!category) return notfound('category')

            const slug = dto.title? slugify(dto.title, 
                {
                    lower: true,
                    strict: true,
                    trim: true,
                }) : undefined
                
            const summary = dto.content ? generateSummary(dto.content) : undefined       

            // first update the post
            const post = await this.prisma.post.update({
                where:{
                    id: postId
                },
                data:{
                    title: dto.title,
                    content: dto.content,
                    slug,
                    summary,
                    contentType: dto.contentType,
                    categoryId: category.id,
                }
            })

            return{
                success: true,
                message: 'post updated successfully',
                post
            }
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed creating a post'
            }
        }
    }

    /**
     * Delete a post from the database.
     */
    async delete(postId: string){
        try {
            const post = await this.prisma.post.findUnique({
                where:{
                    id: postId
                }

            })

            if(post){
                await this.prisma.post.delete({
                    where: {
                        id: post.id
                    }
                })

                return{
                    success: true,
                    message: "post deleted successfully!"
                }
            }

            notfound()

        } catch (error) {
            if(error instanceof HttpException) throw error
            return{
                success: false,
                message: 'failed deleting the post'
            }
        }
    }
}
