import { HttpException, Injectable } from '@nestjs/common';
import { CreateNewsDto } from './dto/create-news.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { conflictError, dateFormater, internalError } from 'src/utils/helpers';
import { EmailService } from 'src/email/email.service';
import { SendNewsletterDto } from './dto';

@Injectable()
export class NewsService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService
  ){}
 
  async getAll(){
      try {
        const news = await this.prisma.newsletterSubscriber.findMany({
            select:{
                id: true,
                user: true,
                createdAt: true
            }
        })

        return{
            users :news.length > 0 ? news.map(item => ({
                id: item.id,
                name: item.user.name,
                email: item.user.email,
                createdAt: dateFormater(item.createdAt)
            })) : []
        }

      } catch (error: any) {
          return{
              success: false,
              message: 'failed fetching users'
          }
      }
  }    

  async create(dto: CreateNewsDto){
    try {
        const user = await this.prisma.user.findUnique({
          where:{
            email: dto.email
          } 
        })

        if(user){

          await this.prisma.newsletterSubscriber.upsert({
            where: {
              userId: user.id,
            },
            update: {},
            create: {
              user: {
                connect: {
                  id: user.id,
                },
              },
            },
          })

          return{
              success: true,
              message: "votre abonnement a reussi"
          }
        }

        const transaction = await this.prisma.$transaction(async (tx)=>{

          const newUser = await tx.user.create({
            data:{
              ...dto
            }
          })

          await tx.newsletterSubscriber.create({
            data:{
              user:{
                connect:{
                  id: newUser.id
                }
              }
            }
          })

          await this.emailService.sendNewsLetterSubscribeEmail(
            dto.email,
            dto.name
          )

          return true

        })
        
        if(transaction){
          return{
              success: true,
              message: "votre abonnement a reussi"
          }
        }

    } catch (error: any) {
      console.log(error)
      // return error.code === 'P2002'
      if(error instanceof HttpException) throw error

      // handles duplicate fields issue
      if(error.code === 'P2002'){
          return{
            success: false,
            message: 'user already exist'
        }
      }
      return{
          success: false,
          message: 'failed creating user'
      }
    }
  }

  async sendNewsletter(dto: SendNewsletterDto){
    try {
      
      const subscribers = await this.prisma.newsletterSubscriber.findMany({
        select: {
          user: {
            select: {
              email: true,
            },
          },
        },
      });
  
      const emails =  subscribers.map(item => (
        item.user.email
      ))
  
      const batches = this.chunk(emails, 100)
  
      await Promise.all(
        batches.map(batch => 
          this.emailService.sendNewsletterEmail(batch, dto.subject, dto.content)
        )
      )
  
      return{
        message: "started sending newsletter emails"
      }
    } catch (error) {
      console.log('error : ',error)
      internalError()
    }
  }

  private chunk<T>(array: T[], size: number): T[][]{
    const result: T[][] = [] 

    for (let i = 0; i < array.length; i+= size){
      result.push(array.slice(i, i + size))
    }

    return result
  }

}
