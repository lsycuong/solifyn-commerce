import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { DigitalFileService } from './digital-file.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('digital-files')
@UseGuards(JwtAuthGuard)
export class DigitalFileController {
  constructor(private readonly digitalFileService: DigitalFileService) {}

  @Post()
  create(
    @Request() req,
    @Body() data: { name: string; url: string; size: number; type: string },
  ) {
    return this.digitalFileService.create(req.user.userId, data);
  }

  @Get()
  findAll(@Request() req) {
    return this.digitalFileService.findAll(req.user.userId);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.digitalFileService.remove(req.user.userId, id);
  }
}
