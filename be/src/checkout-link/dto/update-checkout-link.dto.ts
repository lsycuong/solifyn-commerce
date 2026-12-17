import { PartialType } from '@nestjs/swagger';
import { CreateCheckoutLinkDto } from './create-checkout-link.dto';

export class UpdateCheckoutLinkDto extends PartialType(CreateCheckoutLinkDto) {}
