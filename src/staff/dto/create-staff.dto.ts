import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { UserRole } from "generated/prisma/enums";

export class CreateStaffDto{
    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsString()
    @IsNotEmpty()
    poste!: string

    @IsString()
    @IsNotEmpty()
    photoPath!: string

    @IsString()
    @IsOptional()
    twitter?: string;

    @IsString()
    @IsOptional()
    linkedin?: string;

    @IsString()
    @IsOptional()
    facebook?: string;
}