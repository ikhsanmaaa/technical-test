import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  ALLOWED_RETRY_TARGETS,
  RetrySyncTarget,
} from '../../../../core/contracts/incident.constants';

export class RetrySyncDto {
  @IsOptional()
  @IsString()
  @IsIn(ALLOWED_RETRY_TARGETS)
  target?: RetrySyncTarget;
}
