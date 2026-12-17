import { PartialType } from '@nestjs/swagger';
import { CreateEntitlementDto } from './create-entitlement.dto';

export class UpdateEntitlementDto extends PartialType(CreateEntitlementDto) {}
