import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEmail, IsBoolean, IsNumber, IsObject } from 'class-validator';

export class UpdateUserSettingsDto {
  @ApiProperty({ description: 'The custom store subdomain', required: false, example: 'acme' })
  @IsString()
  @IsOptional()
  subdomain?: string;

  @ApiProperty({ description: 'The store name shown to customers', required: false, example: 'Acme Store' })
  @IsString()
  @IsOptional()
  storeName?: string;

  @ApiProperty({ description: 'JSON structure listing social/contact URLs', required: false, type: Object })
  @IsOptional()
  socialLinks?: any;

  @ApiProperty({ description: 'SEO title tag of the store page', required: false, example: 'Acme - Shop' })
  @IsString()
  @IsOptional()
  pageTitle?: string;

  @ApiProperty({ description: 'SEO description meta tag', required: false, example: 'Buy Acme products here' })
  @IsString()
  @IsOptional()
  seoDescription?: string;

  @ApiProperty({ description: 'SEO preview image URL', required: false, example: 'https://acme.com/seo.png' })
  @IsString()
  @IsOptional()
  seoImage?: string;

  @ApiProperty({ description: 'Favicon image URL', required: false, example: 'https://acme.com/favicon.ico' })
  @IsString()
  @IsOptional()
  faviconUrl?: string;

  @ApiProperty({ description: 'Google Analytics 4 Property ID', required: false, example: 'G-XXXXXX' })
  @IsString()
  @IsOptional()
  googleAnalyticsId?: string;

  @ApiProperty({ description: 'Google Tag Manager Container ID', required: false, example: 'GTM-XXXXXX' })
  @IsString()
  @IsOptional()
  googleTagManagerId?: string;

  @ApiProperty({ description: 'Facebook Meta Pixel ID', required: false, example: '1234567890' })
  @IsString()
  @IsOptional()
  metaPixelId?: string;

  @ApiProperty({ description: 'Company/Store logo image URL', required: false, example: 'https://acme.com/logo.png' })
  @IsString()
  @IsOptional()
  logoUrl?: string;

  @ApiProperty({ description: 'Name of the business entity', required: false, example: 'Acme Inc' })
  @IsString()
  @IsOptional()
  businessTitle?: string;

  @ApiProperty({ description: 'Credit card statement descriptor', required: false, example: 'ACME SHOP' })
  @IsString()
  @IsOptional()
  statementDescriptor?: string;

  @ApiProperty({ description: 'Three-letter currency symbol', required: false, example: 'USD' })
  @IsString()
  @IsOptional()
  defaultCurrency?: string;

  // User record fields
  @ApiProperty({ description: 'User contact email', required: false, example: 'contact@acme.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'User first name', required: false, example: 'John' })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ description: 'User last name', required: false, example: 'Doe' })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ description: 'User profile avatar URL', required: false, example: 'https://acme.com/profile.png' })
  @IsString()
  @IsOptional()
  avatarUrl?: string;

  @ApiProperty({ description: 'Send email notifications on successful payments', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnSuccess?: boolean;

  @ApiProperty({ description: 'Send license keys automatically via email', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  sendLicenseKeyEmail?: boolean;

  @ApiProperty({ description: 'Send download links automatically via email', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  sendDigitalFileEmail?: boolean;

  @ApiProperty({ description: 'Send email notifications on subscription plan changes', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnSubscriptionPlanChanged?: boolean;

  @ApiProperty({ description: 'Send email notifications when subscription is set to cancel', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnSubscriptionSetToCancel?: boolean;

  @ApiProperty({ description: 'Send email notifications when subscription is cancelled', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnSubscriptionCancelled?: boolean;

  @ApiProperty({ description: 'Send email notifications when refund is successful', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnRefundSuccessful?: boolean;

  @ApiProperty({ description: 'Send email notifications when payment fails', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnPaymentFailed?: boolean;

  @ApiProperty({ description: 'Send email notifications when subscription renewal fails', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnSubscriptionRenewalFailed?: boolean;

  @ApiProperty({ description: 'Send email notifications when subscription trial is ending', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnSubscriptionTrialEnding?: boolean;

  @ApiProperty({ description: 'Send email notifications when subscription is paused', required: false, example: true })
  @IsBoolean()
  @IsOptional()
  notifyOnSubscriptionPaused?: boolean;
}
