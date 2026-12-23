import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { randomInt } from 'crypto';
import * as argon from 'argon2';
import { badRequest, dateFormater, forbidden, generatePassword, internalError, notfound, unauthorized } from 'src/utils/helpers';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User, UserRole } from 'generated/prisma/client';
import { AdminLoginDto } from './dto/admin-login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { EmailService } from 'src/email/email.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';

@Injectable()
export class AuthService {

    constructor(
        private prisma: PrismaService,
        private jwt: JwtService,
        private config: ConfigService,
        private emailService: EmailService
    ){}

    // getting new access token with refresh token
    async refresh(user: User){
        try {
            // the issue new access
            // get jwt token and register refresh token
            const tokens = await this.signToken(user.id, user.email, user.role)

            if (tokens) {
                
                //if all good, log the client in 
                return{
                    "accessToken": tokens.accessToken,
                    "refreshToken": tokens.refreshToken,
                } 
            }
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            unauthorized ('Refresh token invalid')
        }
    }

    // authenticate admin
    async login(dto: AdminLoginDto){
        try {
            const authorizedRoles: UserRole[] = [
                UserRole.ADMIN,
                UserRole.SUPER_ADMIN
            ]

            // check if email exist
            const user = await this.prisma.user.findUnique({
                where:{
                    email: dto.email
                },
                select:{
                    id: true,
                    name: true,
                    email: true,
                    password: true,
                    photoPath: true,
                    role: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true
                }                    
            })

            if(user?.password){

                const pwdMatches = await argon.verify(
                    user.password,
                    dto.password
                );

                if (pwdMatches) {
                    
                    if (authorizedRoles.includes(user.role)) {

                        // verify if the user is active
                        if(!user.isActive) forbidden()
                        
                        // get jwt token and register refresh token
                        const tokens = await this.signToken(
                            user.id, 
                            user.email, 
                            user.role)

                        if(tokens){

                            //if all good, log the user in 
                            return{
                                accessToken: tokens.accessToken,
                                refreshToken: tokens.refreshToken,
                                user: {
                                    name: user.name,
                                    email: user.email,
                                    photoPath: user.photoPath,
                                    role: user.role
                                }
                            }  
                        }
                    }

                    forbidden()
                }

                unauthorized('invalid credentails')
            }

            unauthorized('invalid credentails')
            
        } catch (error) {
            if(error instanceof HttpException) throw error
            internalError()
        }
    }

    async resetPassword(dto: ResetPasswordDto, userId: string) {
        try {
            const user = await this.prisma.user.findUnique({
                where: {
                    id: userId
                }
            })

            if (user?.password){

                const isOldPasswordValid = await argon.verify(user.password, dto.oldPassword)

                if (!isOldPasswordValid) {
                    badRequest('le mot de passe que vous essayez de changer ne correspond pas')
                }
    
                const hashedNewPassword = await argon.hash(dto.newPassword)
    
                await this.prisma.user.update({
                    where: {
                        id: userId
                    },
                    data: {
                        password: hashedNewPassword
                    }
                })
    
                return {
                    success: true,
                    message: 'mot de passe mis à jour'
                }
            } 

            notfound()

        } catch (error) {
            if (error instanceof HttpException) throw error
            return{
                success: false,
                message: "failed modifying the password"
            }
        }
    }

    async forgotPassword(dto: ForgotPasswordDto) {
        try {
            const user = await this.prisma.user.findUnique({
                where: {
                    email: dto.email
                },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true
                }
            })

            if (user?.role === UserRole.ADMIN) {
                const temporaryPassword = generatePassword()
                const hashedPassword = await argon.hash(temporaryPassword)

                await this.prisma.user.update({
                    where: {
                        id: user.id
                    },
                    data: {
                        password: hashedPassword,
                        refreshToken: null
                    }
                })

                return await this.emailService.sendForgotPasswordEmail(
                    user.email,
                    user.name,
                    temporaryPassword
                )
            }

            forbidden()
        } catch (error) {
            if (error instanceof HttpException) throw error
            console.log(error)
            internalError()
        }
    }

    // function to sign user credentials and return the access_token
    async signToken(
        userId: string, 
        phone: string,
        role: UserRole
     ){
        try {
            
            
            // define the payload for the jwt
            const payload = {
                sub: userId,
                phone: phone,
                role: role,
            }

            // get jwt secrets from .env
            const jwtAccessSecret = this.config.get('JWT_ACCESS_SECRET')

            const jwtRefreshSecret = this.config.get('JWT_REFRESH_SECRET')

            // generate access token
            const accessToken = await this.jwt.signAsync(payload,{
                expiresIn: '15m',
                secret: jwtAccessSecret
            })

            // generate refresh token
            const refreshToken = await this.jwt.signAsync(payload,{
                expiresIn: '7d',
                secret: jwtRefreshSecret
            })

            // everytime a new token is sign, tokenversion should increment as well
            // and refreshToken should be hashed and updatedi
            const hashedRefreshToken = await argon.hash(refreshToken)

            const d = await this.prisma.user.update({
                where:{
                    id: userId
                },
                data:{
                    refreshToken: hashedRefreshToken
                },
                select:{
                    refreshToken: true
                }
            })

            return {
                accessToken,
                refreshToken
            }

        } catch (error) {
            console.log(error)
        }
    }
}
