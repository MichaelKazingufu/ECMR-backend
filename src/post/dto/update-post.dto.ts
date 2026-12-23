import { Type } from "class-transformer"
import { IsEnum,  IsOptional, IsString } from "class-validator"
import { ContentType } from "generated/prisma/enums"

export class UpdatePostDto{
    @IsString()
    @IsOptional()
    title?: string

    @IsString()
    @IsOptional()
    content?: string

    @IsOptional()
    @IsEnum(ContentType)
    contentType?: ContentType

    @IsString()
    @IsOptional()
    categoryId?: string

    @IsString()
    @IsOptional()
    coverImage?: string
}