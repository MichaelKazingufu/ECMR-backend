import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class EmailService {
    private readonly resend: Resend;

    constructor(private readonly config: ConfigService) {
            this.resend = new Resend(
            this.config.getOrThrow<string>('RESEND_API_KEY'),
        );
    }

    async sendNewsLetterSubscribeEmail(
        email: string,
        name: string,
    ) {
        const { data, error } = await this.resend.emails.send({
            from: this.config.getOrThrow<string>('MAIL_FROM'),
            to: email,
            subject: 'Allen+ newsLetter subscription',
            template: {
                id: 'subscribe-newsletter',
                variables: {
                    "user_name": name,
                },
            },
        });

        if (error) {
            throw new Error(error.message);
        }

        return data;
    }

    async sendNewsletterEmail(
        emails: string[],
        subject: string,
        content: string,
    ) {
        const { data, error } = await this.resend.emails.send({
            from: this.config.getOrThrow<string>('MAIL_FROM'),
            to: "bkmichael75@gmail.com",
            subject,
            html: content,
        });

        if (error) {
            throw new Error(error.message);
        }

        return data;
    }

    async sendAccountCreationEmail(
        email: string,
        name: string,
        password: string
    ) {
        const { data, error } = await this.resend.emails.send({
            from: this.config.getOrThrow<string>('MAIL_FROM'),
            to: email,
            subject: 'Bienvenue chez allen Plus',
            template: {
                id: 'account-creation',
                variables: {
                    "company_name": this.config.getOrThrow<string>('COMPANY_NAME'),
                    "first_name": name,
                    "login_url": `this.config.getOrThrow<string>('DOMAINE_NAME')/admin/login`,
                    "support_email": this.config.getOrThrow<string>('SUPPORT_EMAIL'),
                    "temporary_password": password,
                    "user_email": email
                },
            },
        });

        if (error) {
            throw new Error(error.message);
        }

        return data;
    }

    async sendForgotPasswordEmail(
        email: string,
        name: string,
        password: string
    ) {
        const { data, error } = await this.resend.emails.send({
            from: this.config.getOrThrow<string>('MAIL_FROM'),
            to: email,
            subject: 'Réinitialisation de votre mot de passe',
            template: {
                id: 'forgot-password',
                variables: {
                    "user_name": name,
                    "temporary_password": password,
                     "login_url": `this.config.getOrThrow<string>('DOMAINE_NAME')/admin/login`,
                    "support_email": this.config.getOrThrow<string>('SUPPORT_EMAIL')
                },
            },
        });

        if (error) {
            throw new Error(error.message);
        }

        return data;
    }
}
