import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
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

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 500,
    default: 200,
    example: 200,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number;
}
