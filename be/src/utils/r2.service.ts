import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

@Injectable()
export class R2Service {
  private s3Client: S3Client;
  private bucketName = process.env.R2_BUCKET_NAME || 'fyn-magic';
  private accountId = process.env.R2_ACCOUNT_ID;
  private accessKeyId = process.env.R2_ACCESS_KEY_ID;
  private secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  private publicUrl = process.env.R2_PUBLIC_URL || '';

  constructor() {
    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${this.accountId!}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: this.accessKeyId!,
        secretAccessKey: this.secretAccessKey!,
      },
    });
  }

  async uploadFile(
    file: Express.Multer.File,
    userId: string,
  ): Promise<string> {
    const key = `uploads/users/${userId}/${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return `${this.publicUrl.replace(/\/$/, '')}/${key}`;
  }
}
