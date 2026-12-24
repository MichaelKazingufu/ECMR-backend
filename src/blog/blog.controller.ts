import { Controller, Get, Param, Req, Res } from '@nestjs/common';
import { BlogService } from './blog.service';
import { Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { PostType } from 'generated/prisma/enums';

@Controller('api/blogs')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get(':type')
  getHomeBlogs(@Param('type') type:PostType){
    return this.blogService.getBlogs(type)
  }
  @Get('publication')
  getInternalPosts(){
    return this.blogService.getInternalPosts()
  }

  @Get('presse')
  getPressePosts(){
    return this.blogService.getPressePosts()
  }

  @Get('video')
  getVideoBlogPosts(){
    console.log('ok')
    return this.blogService.getVideoPosts()
  }

  @Get('video/:id')
  getVideoSingleBlog(
    @Param('id')  postId: string,
    @Req() req: Request  ,
    @Res({passthrough: true}) res: Response      
  ){
    let visitorId = req.cookies.visitorId

    if(!visitorId){
      visitorId = randomUUID()

      res.cookie('visitorId', visitorId,{
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      })
    }

    return this.blogService.getVideoSingleBlog(postId, visitorId)
  }

  @Get(':id')
  getSingleBlog(
    @Param('id')  postId: string,
    @Req() req: Request  ,
    @Res({passthrough: true}) res: Response      
  ){
    let visitorId = req.cookies.visitorId

    if(!visitorId){
      visitorId = randomUUID()

      res.cookie('visitorId', visitorId,{
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      })
    }

    return this.blogService.getSingleBlog(postId, visitorId)
  }

  
}
