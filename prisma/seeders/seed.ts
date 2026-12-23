import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, UserRole } from "./../../generated/prisma/client";
import * as argon from 'argon2';

const adapter = new PrismaPg ({ 
    connectionString: process.env.DATABASE_URL!
    });

const prisma = new PrismaClient({adapter})

async function main(){
    await prisma.user.upsert({
        where:{
            email: 'admin@test.com'
        },
        create:{
            name: 'Admin ECMR',
            email: 'admin@test.com',
            role: UserRole.SUPER_ADMIN,
            password: await argon.hash('Admin243'),
        },
        update:{
        }    
    })

    console.log('admin user seeded')
    console.log('database seeded successfully')
}

main()
    .catch(console.error)
    .finally(()=> prisma.$disconnect())
