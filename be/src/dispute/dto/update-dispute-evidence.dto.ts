import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class DisputeAttachmentDto {
  @ApiProperty({
    description: 'The uploaded file ID from the file service',
    example: 'file_123',
  })
  @IsString()
  id: string;
}

export class UpdateDisputeEvidenceDto {
  @ApiProperty({
    description: 'Evidence showing cancellation policy details',
    required: false,
    type: DisputeAttachmentDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => DisputeAttachmentDto)
  cancellation_policy_attachment?: DisputeAttachmentDto;

  @ApiProperty({
    description: 'Evidence demonstrating communications with the customer',
    required: false,
    type: DisputeAttachmentDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => DisputeAttachmentDto)
  customer_communication_attachment?: DisputeAttachmentDto;

  @ApiProperty({
    description: 'Evidence showing refund policy details',
    required: false,
    type: DisputeAttachmentDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => DisputeAttachmentDto)
  refund_policy_attachment?: DisputeAttachmentDto;

  @ApiProperty({
    description: 'Uncategorized supporting files or documents',
    required: false,
    type: DisputeAttachmentDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => DisputeAttachmentDto)
  uncategorized_attachment?: DisputeAttachmentDto;
}
