import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  ALLOWED_RETRY_TARGETS,
  RetrySyncTarget,
} from '../../../../core/contracts/incident.constants';

export class RetrySyncDto {
  @ApiPropertyOptional({
    enum: ALLOWED_RETRY_TARGETS,
    default: 'all',
    example: 'all',
  })
  @IsOptional()
  @IsString()
  @IsIn(ALLOWED_RETRY_TARGETS)
  target?: RetrySyncTarget;
}
