import {
  Controller,
  Get,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AppService } from './app.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { R2Service } from './utils/r2.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { memoryStorage } from 'multer';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly r2Service: R2Service,
  ) {}

  @Get()
  getHello(): never {
    return this.appService.getHello();
  }

  @UseGuards(JwtAuthGuard)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB max
    fileFilter: (req, file, cb) => {
      const allowedMimeTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
        'application/pdf',
        'video/mp4', 'video/webm',
      ];
      if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException(
          `File type '${file.mimetype}' is not allowed. Allowed types: images, PDF, video.`
        ), false);
      }
    },
  }))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    try {
      const url = await this.r2Service.uploadFile(file, req.user.id);
      // Note: If you have a custom domain or r2.dev URL, prefix it here
      // Example: return { url: `https://your-public-domain.com${url}` };

      // For now we return the relative path, you should prefix this in your frontend
      // or we can add the prefix here once you provide it.
      return { url };
    } catch (error) {
      console.error('R2 Upload failed:', error);
      throw new BadRequestException('Upload failed: ' + error.message);
    }
  }
}
