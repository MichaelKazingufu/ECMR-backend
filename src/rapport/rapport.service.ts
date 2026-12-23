import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { dateFormater, formatFileSize, internalError, notfound } from 'src/utils/helpers';

@Injectable()
export class RapportService {
  constructor(private readonly prisma: PrismaService) {}

  async getRapports() {
    try {
        const rapports = await this.prisma.rapport.findMany({
            orderBy: {
                createdAt: 'desc',
            },
        });

        return rapports.map(item=>({
            id: item.id,
            fileName: item.fileName,
            mimeType: item.mimeType,
            size: formatFileSize(Number(item.size)),
            createdAt: dateFormater(item.createdAt)
        }))
    } catch (error: any) {
        internalError()
    }
  }

  async findById(id :string) {
    try {
        const rapport = await this.prisma.rapport.findUnique({
            where: {id},
            select:{
                fileKey: true
            }
        })

        if(rapport){
            return rapport
        }

        notfound()

    } catch (error: any) {
        if(error instanceof HttpException) throw error
        internalError()
    }
  }
}
