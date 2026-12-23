import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';

@Injectable()
export class PrismaService extends PrismaClient{
    constructor(private config: ConfigService){
        const adapter = new PrismaPg ({ 
            connectionString: config.get('DATABASE_URL'),
         });
         super({ adapter });
    }

    cleanDb(){
        return this.$transaction([
            this.user.deleteMany(),
            this.staff.deleteMany(),
            this.post.deleteMany(),
            this.category.deleteMany(),
            this.newsletterSubscriber.deleteMany(),
        ]) 
    }
}
