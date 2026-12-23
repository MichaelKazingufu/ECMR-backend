import { IsEmail, IsNotEmpty, IsString } from "class-validator"

export class CreateNewsDto {
    @IsString()
    @IsNotEmpty()
    name!: string

    @IsEmail()
    @IsNotEmpty()
    email!: string
}
