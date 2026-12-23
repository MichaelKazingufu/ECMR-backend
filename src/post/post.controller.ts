import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PostService } from './post.service';
import { CreatePostDto, UpdatePostDto } from './dto';
import { AuthGuard } from 'src/auth/guard';
import { RolesGuard } from 'src/role/guard';
import { PostType, UserRole } from 'generated/prisma/enums';
import { Roles } from 'src/role/decorator';

@Controller('api/posts')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
export class PostController {
  constructor(private readonly postService: PostService) {}

  /**
   * Retrieve all posts from the database.
   */
  @Get(':id')
  async getPosts(@Param('id') id:PostType) {
    return this.postService.getPosts(id);
  }

  /**
   * Retrieve a single post by id and track the visitor view.
   */
  @Get(':id')
  async getPostById(
    @Param('id') postId: string,
  ) {
    return this.postService.getPostById(postId);
  }

  /**
   * Retrieve a single post by id and track the visitor view.
   */

  /**
   * Create a new post using the supplied payload.
   */
  @Post()
  async create(@Body() dto: CreatePostDto) {
    return this.postService.create(dto);
  }

  /**
   * Publish a draft post after review.
   */
  @Patch('publish/:id')
  async publish(
    @Param('id') postId: string,
    @Body() dto: UpdatePostDto
  ) {
    return this.postService.publish(postId, dto);
  }

  /**
   * Archive a published post.
   */
  @Patch('archive/:id')
  async archive(@Param('id') postId: string) {
    return this.postService.archive(postId);
  }

  /**
   * Update an existing post.
   */
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postService.update(id, dto);
  }

  /**
   * Delete a post permanently.
   */
  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.postService.delete(id);
  }
}
