import { IsBoolean, IsOptional, IsString, IsNotEmpty, IsInt, Min, IsEmail } from 'class-validator';

export class UpdateRecoverySettingDto {
  @IsBoolean()
  @IsOptional()
  abandonedCartEnabled?: boolean;

  @IsBoolean()
  @IsOptional()
  dunningEnabled?: boolean;
}

export class UpdateRecoveryEmailTemplateDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  body?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsInt()
  @Min(0)
  @IsOptional()
  delayHours?: number;

  @IsString()
  @IsOptional()
  replyTo?: string;
}
