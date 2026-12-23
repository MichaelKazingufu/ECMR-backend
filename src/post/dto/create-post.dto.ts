
import {IsEnum, isEnum, IsNotEmpty, IsOptional, IsString  } from "class-validator"
import { ContentType, PostType } from "generated/prisma/enums" 

export class CreatePostDto{
    @IsString()
    @IsNotEmpty()
    title!: string

    @IsString()
    @IsNotEmpty()
    content!: string

    @IsEnum(ContentType)
    contentType!: ContentType

    @IsEnum(PostType)
    postType!: PostType

    @IsString()
    @IsNotEmpty()
    categoryId!: string

    @IsString()
    @IsNotEmpty()
    thumbnail!: string
}
