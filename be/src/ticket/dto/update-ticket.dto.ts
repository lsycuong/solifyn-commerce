import { IsOptional, IsEnum } from 'class-validator';

export class UpdateTicketDto {
  @IsEnum(['PENDING', 'IN_PROGRESS', 'ANSWERED', 'CLOSED'])
  @IsOptional()
  status?: 'PENDING' | 'IN_PROGRESS' | 'ANSWERED' | 'CLOSED';

  @IsEnum(['LOW', 'MEDIUM', 'HIGH'])
  @IsOptional()
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';

  @IsEnum(['SALES', 'ACCOUNTING', 'TECHNICAL', 'CUSTOMER_SERVICE'])
  @IsOptional()
  department?: 'SALES' | 'ACCOUNTING' | 'TECHNICAL' | 'CUSTOMER_SERVICE';
}
