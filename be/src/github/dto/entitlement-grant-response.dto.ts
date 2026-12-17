import { ApiProperty } from '@nestjs/swagger';

export class EntitlementGrantResponseDto {
  @ApiProperty({ description: 'The unique entitlement grant ID.', format: 'uuid', example: 'grant_123456' })
  id: string;

  @ApiProperty({ description: 'The business ID context.', format: 'uuid', example: 'biz_123456' })
  businessId: string;

  @ApiProperty({ description: 'The customer ID.', format: 'uuid', example: 'cust_123456' })
  customerId: string;

  @ApiProperty({ description: 'Associated payment transaction ID.', format: 'uuid', required: false, example: 'pay_123456' })
  paymentId?: string;

  @ApiProperty({ description: 'The purchased product ID.', format: 'uuid', example: 'prod_123456' })
  productId: string;

  @ApiProperty({ description: 'The type of entitlement (e.g. GITHUB, DISCORD, TELEGRAM).', example: 'GITHUB' })
  type: string;

  @ApiProperty({ description: 'Target GitHub repository (owner/repo) if type is GITHUB.', required: false, example: 'solifyn/premium-app' })
  githubRepo?: string;

  @ApiProperty({ description: 'GitHub access permission level if type is GITHUB.', required: false, example: 'pull' })
  githubPermission?: string;

  @ApiProperty({ description: 'The connected customer GitHub username.', required: false, example: 'octocat' })
  githubUsername?: string;

  @ApiProperty({ description: 'Target Discord Guild ID if type is DISCORD.', required: false, example: '123456789012345678' })
  discordGuildId?: string;

  @ApiProperty({ description: 'Target Discord Role ID if type is DISCORD.', required: false, example: '876543210987654321' })
  discordRoleId?: string;

  @ApiProperty({ description: 'The connected customer Discord username.', required: false, example: 'discorduser#1234' })
  discordUsername?: string;

  @ApiProperty({ description: 'The connected customer Discord user ID.', required: false, example: '112233445566778899' })
  discordUserId?: string;

  @ApiProperty({ description: 'The Framer template ID if type is FRAMER.', required: false, format: 'uuid', example: 'tmpl_123456' })
  framerTemplateId?: string;

  @ApiProperty({ description: 'The single-use remix link generated for the customer if type is FRAMER.', required: false, example: 'https://api.solifyn.com/v1/framer/remix/grant_123456' })
  framerRemixLink?: string;

  @ApiProperty({ description: 'Delivery status of the collaborator invite (pending, delivered, failed, revoked).', example: 'pending' })
  status: string;

  @ApiProperty({ description: 'OAuth URL to redirect the customer to.', required: false, example: 'https://github.com/login/oauth/authorize...' })
  oauthUrl?: string;

  @ApiProperty({ description: 'Error message if invitation delivery failed.', required: false, example: 'Permission denied' })
  errorDetails?: string;

  @ApiProperty({ description: 'Platform-specific metadata.', required: false, type: Object })
  metadata?: any;

  @ApiProperty({ description: 'Creation timestamp.' })
  createdAt: string;

  @ApiProperty({ description: 'Modification timestamp.' })
  updatedAt: string;
}
