import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import {
  ALLOWED_CATEGORIES,
  IncidentCategory,
} from '../../../../core/contracts/incident.constants';

export class UpdateIncidentCategoryDto {
  @ApiProperty({
    enum: ALLOWED_CATEGORIES,
    example: 'Billing',
  })
  @IsString()
  @IsIn(ALLOWED_CATEGORIES)
  category!: IncidentCategory;
}
