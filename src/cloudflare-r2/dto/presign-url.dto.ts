import { IsNotEmpty, IsOptional, IsString } from "class-validator"

export class PresignUrlDto{    
    @IsString()
    @IsNotEmpty()
    fileName!:    string

    @IsString()
    @IsOptional()
    fileKey?:    string
    
    @IsString()
    @IsNotEmpty()
    contentType!:  string

    @IsString()
    @IsNotEmpty()
    payload!:  "report" | "image"
}