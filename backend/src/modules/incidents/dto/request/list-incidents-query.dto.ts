import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  ALLOWED_SORT_ORDERS,
  ALLOWED_URGENCIES,
  IncidentSortOrder,
  IncidentUrgency,
} from '../../../../core/contracts/incident.constants';

export class ListIncidentsQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(ALLOWED_URGENCIES)
  urgency?: IncidentUrgency;

  @IsOptional()
  @IsString()
  @IsIn(ALLOWED_SORT_ORDERS)
  sort?: IncidentSortOrder;
}
