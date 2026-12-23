import { IsBoolean, IsNotEmpty } from "class-validator";

export class ChangeuserStatusDto{
    @IsNotEmpty()
    @IsBoolean()
    isActive!: boolean
}