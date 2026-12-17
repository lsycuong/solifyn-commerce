import { IsString, IsNotEmpty, IsEnum, IsArray, IsOptional, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class TicketAttachmentDto {
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @IsString()
  @IsNotEmpty()
  fileUrl: string;

  @IsNumber()
  @IsNotEmpty()
  fileSize: number;

  @IsString()
  @IsOptional()
  mimeType?: string;
}

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  content: string; // The HTML text body from RichTextEditor

  @IsEnum(['DEVELOPER', 'CUSTOMER', 'MERCHANT'])
  @IsNotEmpty()
  userType: 'DEVELOPER' | 'CUSTOMER' | 'MERCHANT';

  @IsEnum(['SALES', 'ACCOUNTING', 'TECHNICAL', 'CUSTOMER_SERVICE'])
  @IsNotEmpty()
  department: 'SALES' | 'ACCOUNTING' | 'TECHNICAL' | 'CUSTOMER_SERVICE';

  /**
   * @deprecated Priority is now automatically assigned based on the user's
   * active business plan (PRO/BUSINESS → HIGH, STARTER → MEDIUM).
   * Any value provided here will be ignored by the service.
   */
  @IsEnum(['LOW', 'MEDIUM', 'HIGH'])
  @IsOptional()
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';


  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => TicketAttachmentDto)
  attachments?: TicketAttachmentDto[];
}
