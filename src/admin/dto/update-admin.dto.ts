import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Matches } from "class-validator"

export class UpdateAdminDto{
    @IsOptional()
    @IsString()
    name?: string

    @IsOptional()
    @IsEmail()
    email?: string

    @IsOptional()
    @IsString()
    photoPath?: string
}