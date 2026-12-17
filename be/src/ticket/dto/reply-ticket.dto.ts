import { IsString, IsNotEmpty, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TicketAttachmentDto } from './create-ticket.dto';

export class ReplyTicketDto {
  @IsString()
  @IsNotEmpty()
  content: string; // The HTML text body from RichTextEditor

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => TicketAttachmentDto)
  attachments?: TicketAttachmentDto[];
}
