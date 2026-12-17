import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Res,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import type { Response } from 'express';
import { FramerService } from './framer.service';
import { CreateFramerTemplateDto } from './dto/create-framer-template.dto';
import { UpdateFramerTemplateDto } from './dto/update-framer-template.dto';
import { FramerTemplateResponseDto } from './dto/framer-template-response.dto';
import { JwtOrApiKeyGuard } from '../auth/jwt-or-api-key.guard';
import { BusinessGuard } from '../auth/business.guard';
import { ActiveBusiness } from '../auth/active-business.decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';

@ApiTags('Framer Integration')
@Controller('framer')
export class FramerController {
  constructor(private readonly framerService: FramerService) {}

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Post('templates')
  @ApiOperation({
    summary: 'Create Framer Template',
    operationId: 'framer:createTemplate',
    description: 'Registers a new Framer template with its public remix link for the active business.',
  })
  @ApiResponse({ status: 201, type: FramerTemplateResponseDto, description: 'Template created successfully.' })
  async create(
    @ActiveBusiness() businessId: string,
    @Body() dto: CreateFramerTemplateDto,
  ) {
    return this.framerService.createTemplate(businessId, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('templates')
  @ApiOperation({
    summary: 'List Framer Templates',
    operationId: 'framer:listTemplates',
    description: 'Retrieves all registered Framer templates for the active business.',
  })
  @ApiResponse({ status: 200, type: [FramerTemplateResponseDto], description: 'List of Framer templates.' })
  async list(@ActiveBusiness() businessId: string) {
    return this.framerService.listTemplates(businessId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Get('templates/:id')
  @ApiOperation({
    summary: 'Retrieve Framer Template',
    operationId: 'framer:getTemplate',
    description: 'Retrieves details of a specific registered Framer template.',
  })
  @ApiParam({ name: 'id', description: 'The Framer template ID' })
  @ApiResponse({ status: 200, type: FramerTemplateResponseDto, description: 'Details of the Framer template.' })
  async get(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    return this.framerService.getTemplate(id, businessId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Put('templates/:id')
  @ApiOperation({
    summary: 'Update Framer Template',
    operationId: 'framer:updateTemplate',
    description: 'Updates a registered Framer template for the active business.',
  })
  @ApiParam({ name: 'id', description: 'The Framer template ID' })
  @ApiResponse({ status: 200, type: FramerTemplateResponseDto, description: 'Template updated successfully.' })
  async update(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
    @Body() dto: UpdateFramerTemplateDto,
  ) {
    return this.framerService.updateTemplate(id, businessId, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtOrApiKeyGuard, BusinessGuard)
  @Delete('templates/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete Framer Template',
    operationId: 'framer:deleteTemplate',
    description: 'Deletes a registered Framer template for the active business.',
  })
  @ApiParam({ name: 'id', description: 'The Framer template ID' })
  @ApiResponse({ status: 204, description: 'Template deleted successfully.' })
  async delete(
    @Param('id') id: string,
    @ActiveBusiness() businessId: string,
  ) {
    await this.framerService.deleteTemplate(id, businessId);
  }

  @Get('remix/:grantId')
  @ApiOperation({
    summary: 'Resolve Public Framer Remix Redirect',
    operationId: 'framer:resolveRemixRedirect',
    description: 'Public endpoint to resolve customer single-use Framer template remix redirect link.',
  })
  @ApiParam({ name: 'grantId', description: 'The unique entitlement grant ID' })
  @ApiResponse({ status: 302, description: 'Redirects client to Framer remix URL.' })
  async resolveRemix(
    @Param('grantId') grantId: string,
    @Res() res: Response,
  ) {
    try {
      const remixLink = await this.framerService.resolveRemixLink(grantId);
      return res.redirect(HttpStatus.FOUND, remixLink);
    } catch (err: any) {
      res.setHeader('Content-Type', 'text/html');
      return res.status(HttpStatus.BAD_REQUEST).send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Remix Link Expired</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        body {
            background-color: #0a0a0a;
            color: #e4e4e7;
            font-family: 'Inter', sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
        }
        .card {
            background-color: rgba(255, 255, 255, 0.02);
            border: 1px solid rgba(255, 255, 255, 0.1);
            padding: 2.5rem;
            border-radius: 12px;
            max-width: 420px;
            text-align: center;
            box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
        }
        h1 {
            font-size: 1.5rem;
            font-weight: 600;
            color: #f4f4f5;
            margin-top: 0;
            margin-bottom: 0.75rem;
        }
        p {
            font-size: 0.875rem;
            color: #a1a1aa;
            line-height: 1.5;
            margin-bottom: 1.5rem;
        }
        .icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background-color: rgba(239, 68, 68, 0.1);
            color: #ef4444;
            font-size: 1.5rem;
            margin-bottom: 1rem;
        }
        a {
            display: inline-block;
            background-color: #f4f4f5;
            color: #09090b;
            text-decoration: none;
            padding: 0.75rem 1.5rem;
            border-radius: 6px;
            font-size: 0.875rem;
            font-weight: 500;
            transition: background-color 0.2s;
        }
        a:hover {
            background-color: #e4e4e7;
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="icon">⚠️</div>
        <h1>Link Expired or Invalid</h1>
        <p>This Framer Remix link is single-use and has already been activated, or the entitlement is no longer valid.</p>
        <a href="https://solifyn.com">Go to Solifyn</a>
    </div>
</body>
</html>
      `);
    }
  }
}
