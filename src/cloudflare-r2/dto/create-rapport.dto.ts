import { IsNotEmpty, IsNumber, IsString } from "class-validator"

export class CreateRapportDto{
    @IsString()
    @IsNotEmpty()
    fileName!:      string

    @IsString()
    @IsNotEmpty()
    fileKey!:       string

    @IsString()
    @IsNotEmpty()
    mimeType!:      string

    @IsNumber()
    @IsNotEmpty()
    size!:          number
}