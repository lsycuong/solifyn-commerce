import { IsEmail, IsNotEmpty, IsObject, IsOptional, IsBoolean } from 'class-validator';

export class CreateNotificationEmailDto {
  @IsEmail({}, { message: 'Invalid email address' })
  @IsNotEmpty()
  email: string;

  @IsObject()
  @IsOptional()
  preferences?: Record<string, boolean>;
}

export class UpdateNotificationEmailDto {
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsObject()
  @IsOptional()
  preferences?: Record<string, boolean>;
}
