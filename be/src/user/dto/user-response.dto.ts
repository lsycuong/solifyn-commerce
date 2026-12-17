import { ApiProperty } from '@nestjs/swagger';

export class UserThemeResponseDto {
  @ApiProperty({ description: 'Theme configuration ID', example: 'theme_123' })
  id: string;

  @ApiProperty({
    description: 'Styling config JSON (fontFamily, borderRadius, colors)',
    type: Object,
    example: { theme: { primaryColor: '#0f172a', fontFamily: 'Inter' } },
  })
  config: any;

  @ApiProperty({
    description: 'Logo/avatar image URL',
    required: false,
    nullable: true,
    example: 'https://acme.com/avatar.png',
  })
  avatarUrl?: string;

  @ApiProperty({
    description: 'Header banner image URL',
    required: false,
    nullable: true,
    example: 'https://acme.com/banner.png',
  })
  bannerUrl?: string;

  @ApiProperty({ description: 'The linked business ID', example: 'biz_123' })
  businessId: string;
}

export class UserPageResponseDto {
  @ApiProperty({ description: 'Store page record ID', example: 'page_123' })
  id: string;

  @ApiProperty({ description: 'Unique subdomain', example: 'acme' })
  subdomain: string;

  @ApiProperty({ description: 'Friendly store name', example: 'Acme Shop' })
  storeName: string;

  @ApiProperty({
    description: 'Styling config JSON',
    type: Object,
    example: { theme: { primaryColor: '#0f172a' } },
  })
  config: any;

  @ApiProperty({ description: 'Linked business ID', example: 'biz_123' })
  businessId: string;
}

export class DashboardStatsDto {
  @ApiProperty({ description: 'Gross revenue in cents', example: 500000 })
  revenue: number;

  @ApiProperty({ description: 'Total payments processed count', example: 120 })
  ordersCount: number;

  @ApiProperty({ description: 'Gross amount refunded in cents', example: 1500 })
  refundsCount: number;

  @ApiProperty({ description: 'Number of active paying customers/memberships', example: 85 })
  activeMemberships: number;
}

export class UserStatsResponseDto {
  @ApiProperty({ description: 'Core metric summaries', type: DashboardStatsDto })
  summary: DashboardStatsDto;

  @ApiProperty({
    description: 'Graph data plotting daily analytics over past month',
    type: [Object],
    example: [{ date: '2025-01-01', revenue: 12000, orders: 3 }],
  })
  chartData: any[];
}

export class UserSettingsResponseDto {
  @ApiProperty({ description: 'User ID', example: 'usr_123' })
  id: string;

  @ApiProperty({ description: 'Primary email address', example: 'contact@acme.com' })
  email: string;

  @ApiProperty({ description: 'First name', required: false, nullable: true, example: 'John' })
  firstName?: string;

  @ApiProperty({ description: 'Last name', required: false, nullable: true, example: 'Doe' })
  lastName?: string;

  @ApiProperty({ description: 'Profile avatar image URL', required: false, nullable: true, example: 'https://acme.com/avatar.png' })
  avatarUrl?: string;

  @ApiProperty({ description: 'Auto-email receipt toggled', example: true })
  notifyOnSuccess: boolean;

  @ApiProperty({ description: 'Send license keys email automatically', example: true })
  sendLicenseKeyEmail: boolean;

  @ApiProperty({ description: 'Send digital delivery download link emails automatically', example: true })
  sendDigitalFileEmail: boolean;
}

export class WhopApiKeysResponseDto {
  @ApiProperty({ description: 'Indicates success status', example: true })
  success: boolean;
}
