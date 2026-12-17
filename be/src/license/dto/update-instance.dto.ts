import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInstanceDto {
  @ApiProperty({
    description: 'The updated friendly name of the instance',
    required: false,
    example: 'Developer Laptop',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  instanceName?: string;

  @ApiProperty({
    description: 'The updated IP address of the client device',
    required: false,
    example: '192.168.1.1',
  })
  @IsString()
  @IsOptional()
  @MaxLength(45)
  ipAddress?: string;
}
