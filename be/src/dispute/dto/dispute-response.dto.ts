import { ApiProperty } from '@nestjs/swagger';

export class DisputeEvidenceDto {
  @ApiProperty({
    description: 'Cancellation policy attachment ID',
    required: false,
    nullable: true,
    example: 'file_123',
  })
  cancellation_policy?: string;

  @ApiProperty({
    description: 'Customer communication attachment ID',
    required: false,
    nullable: true,
    example: 'file_456',
  })
  customer_communication?: string;

  @ApiProperty({
    description: 'Refund policy attachment ID',
    required: false,
    nullable: true,
    example: 'file_789',
  })
  refund_policy?: string;

  @ApiProperty({
    description: 'Uncategorized attachment ID',
    required: false,
    nullable: true,
    example: 'file_000',
  })
  uncategorized?: string;
}

export class DisputeResponseDto {
  @ApiProperty({ description: 'The dispute ID', example: 'dsp_123' })
  id: string;

  @ApiProperty({ description: 'The Whop Dispute ID', example: 'dspt_123' })
  whopId: string;

  @ApiProperty({ description: 'The dispute amount', example: 15.0 })
  amount: number;

  @ApiProperty({ description: 'The currency code', example: 'usd' })
  currency: string;

  @ApiProperty({
    description: 'The status of the dispute',
    example: 'warning_needs_response',
  })
  status: string;

  @ApiProperty({
    description: 'The reason for the dispute',
    required: false,
    nullable: true,
    example: 'Product not received',
  })
  reason?: string;

  @ApiProperty({
    description: 'Whether the evidence is still editable',
    example: true,
  })
  editable: boolean;

  @ApiProperty({
    description: 'Timestamp by when evidence must be submitted',
    required: false,
    nullable: true,
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  needsResponseBy?: Date;

  @ApiProperty({
    description: 'Whether Visa RDR was applied',
    example: false,
  })
  visaRdr: boolean;

  @ApiProperty({
    description: 'Customer billing address details',
    required: false,
    nullable: true,
    example: '123 Main St, New York, NY',
  })
  billingAddress?: string;

  @ApiProperty({
    description: 'Customer name',
    required: false,
    nullable: true,
    example: 'John Doe',
  })
  customerName?: string;

  @ApiProperty({
    description: 'Customer email address',
    required: false,
    nullable: true,
    example: 'customer@example.com',
  })
  customerEmail?: string;

  @ApiProperty({
    description: 'Additional notes',
    required: false,
    nullable: true,
    example: 'Customer requested a refund',
  })
  notes?: string;

  @ApiProperty({
    description: 'Product or service description',
    required: false,
    nullable: true,
    example: 'Premium Subscription',
  })
  productDescription?: string;

  @ApiProperty({
    description: 'Service or purchase date',
    required: false,
    nullable: true,
    example: '2025-01-01',
  })
  serviceDate?: string;

  @ApiProperty({
    description: 'Log of access activity',
    required: false,
    nullable: true,
    example: 'Logged in from IP 1.2.3.4',
  })
  accessActivityLog?: string;

  @ApiProperty({
    description: 'Evidence attachments associated with the dispute',
    required: false,
    nullable: true,
    type: DisputeEvidenceDto,
  })
  evidence?: any;

  @ApiProperty({
    description: 'The associated payment ID',
    example: 'pay_123',
  })
  paymentId: string;

  @ApiProperty({
    description: 'The associated business ID',
    example: 'biz_123',
  })
  businessId?: string;

  @ApiProperty({
    description: 'Timestamp when the dispute was created',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the dispute was last updated',
    example: '2025-01-01T12:00:00Z',
    format: 'date-time',
  })
  updatedAt: Date;
}

export class DisputeListMetaDto {
  @ApiProperty({ description: 'Total count of disputes', example: 10 })
  total: number;

  @ApiProperty({ description: 'Current page number', example: 1 })
  page: number;

  @ApiProperty({ description: 'Limit of items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total number of pages', example: 1 })
  totalPages: number;
}

export class DisputeListResponseDto {
  @ApiProperty({
    description: 'List of disputes',
    type: [DisputeResponseDto],
  })
  data: DisputeResponseDto[];

  @ApiProperty({
    description: 'Pagination metadata',
    type: DisputeListMetaDto,
  })
  meta: DisputeListMetaDto;
}

export class DisputeFileUploadResponseDto {
  @ApiProperty({ description: 'Uploaded file ID', example: 'file_123' })
  id: string;

  @ApiProperty({ description: 'Name of the file', example: 'evidence.png' })
  filename: string;

  @ApiProperty({
    description: 'S3 presigned upload URL',
    example: 'https://whop-s3-upload-url...',
    required: false,
  })
  upload_url?: string;

  @ApiProperty({
    description: 'HTTP headers required for the S3 upload request',
    required: false,
    type: Object,
  })
  upload_headers?: Record<string, any>;
}
