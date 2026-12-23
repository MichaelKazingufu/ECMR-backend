import { IsEmail, IsEnum, IsOptional, IsString } from "class-validator";
import { UserRole } from "generated/prisma/enums";

export class UpdateStaffDto{
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    poste?: string

    @IsString()
    @IsOptional()
    photoPath?: string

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