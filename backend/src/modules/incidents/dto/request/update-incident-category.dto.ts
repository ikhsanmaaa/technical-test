import { IsIn, IsString } from 'class-validator';
import {
  ALLOWED_CATEGORIES,
  IncidentCategory,
} from '../../../../core/contracts/incident.constants';

export class UpdateIncidentCategoryDto {
  @IsString()
  @IsIn(ALLOWED_CATEGORIES)
  category!: IncidentCategory;
}
