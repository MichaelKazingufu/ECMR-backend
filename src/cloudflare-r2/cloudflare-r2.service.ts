import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { CreateRapportDto, PresignUrlDto } from './dto';
import { internalError } from 'src/utils/helpers';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CloudflareR2Service {
    private readonly s3Client: S3Client;
    private readonly bucketName: string;

    constructor(
        private readonly config: ConfigService,
        private readonly prisma: PrismaService
    ) {
        this.bucketName = this.config.getOrThrow<string>('R2_BUCKET_NAME');

        this.s3Client = new S3Client({
            endpoint: this.config.getOrThrow<string>('R2_ENDPOINT'),
            region: 'auto',
            credentials: {
                accessKeyId: this.config.getOrThrow<string>('R2_ACCESS_KEY_ID'),
                secretAccessKey: this.config.getOrThrow<string>(
                'R2_SECRET_ACCESS_KEY',
                ),
            },
        });
    }

    async generatePresignedUrl(dto: PresignUrlDto): Promise<{ uploadUrl: string; key: string }> {
        const year = new Date().getFullYear();

        const uniqueKey = dto.fileKey? 
            dto.fileKey : dto.payload === "report"?
             `reports/${year}/${Date.now()}-${dto.fileName}`:
             `images/${Date.now()}-${dto.fileName}`

        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: uniqueKey,
            ContentType: dto.contentType,
        });

        const uploadUrl = await getSignedUrl(this.s3Client, command, {
            expiresIn: 300,
        });
        return {
            uploadUrl,
            key: uniqueKey,
        };
    }

    async generateDownloadUrl(key: string): Promise<{ downloadUrl: string }> {
        const command = new GetObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            ResponseContentDisposition: 'attachment',
        });

        const downloadUrl = await getSignedUrl(
            this.s3Client,
            command,
            {
                expiresIn: 60 * 5,
            },
        );

        return {
            downloadUrl,
        };
    }

    async createRapport(dto: CreateRapportDto){
        try {
            await this.prisma.rapport.create({
                data:{
                    ...dto
                }
            })

            return{
                success: true,
                message: "file uploaded successfully!"
            }
            
        } catch (error) {
            internalError()
        }
    }
}