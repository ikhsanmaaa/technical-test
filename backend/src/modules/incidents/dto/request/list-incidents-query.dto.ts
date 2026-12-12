import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  ALLOWED_SORT_ORDERS,
  ALLOWED_URGENCIES,
  IncidentSortOrder,
  IncidentUrgency,
} from '../../../../core/contracts/incident.constants';

export class ListIncidentsQueryDto {
  @ApiPropertyOptional({
    enum: ALLOWED_URGENCIES,
    example: 'Critical',
  })
  @IsOptional()
  @IsString()
  @IsIn(ALLOWED_URGENCIES)
  urgency?: IncidentUrgency;

  @ApiPropertyOptional({
    enum: ALLOWED_SORT_ORDERS,
    default: 'priority',
    example: 'priority',
  })
  @IsOptional()
  @IsString()
  @IsIn(ALLOWED_SORT_ORDERS)
  sort?: IncidentSortOrder;
}
