import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ListIncidentsQueryDto } from './dto/request/list-incidents-query.dto';
import { RetrySyncDto } from './dto/request/retry-sync.dto';
import { UpdateIncidentCategoryDto } from './dto/request/update-incident-category.dto';
import { IncidentMetricsResponseDto } from './dto/response/incident-metrics.response.dto';
import { IncidentResponseDto } from './dto/response/incident.response.dto';
import { IncidentsService } from './incidents.service';

@ApiTags('Incidents')
@Controller('incidents')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Get()
  async listIncidents(
    @Query() query: ListIncidentsQueryDto,
  ): Promise<IncidentResponseDto[]> {
    return this.incidentsService.listIncidents(
      query.urgency,
      query.sort,
      query.limit,
    );
  }

  @Get('metrics')
  async getMetrics(): Promise<IncidentMetricsResponseDto> {
    return this.incidentsService.getMetrics();
  }

  @Patch(':id/category')
  async updateCategory(
    @Param('id', new ParseUUIDPipe()) incidentId: string,
    @Body() body: UpdateIncidentCategoryDto,
  ): Promise<IncidentResponseDto> {
    return this.incidentsService.updateIncidentCategory(
      incidentId,
      body.category,
    );
  }

  @Post(':id/retry-sync')
  @HttpCode(HttpStatus.OK)
  async retrySync(
    @Param('id', new ParseUUIDPipe()) incidentId: string,
    @Body() body: RetrySyncDto,
  ): Promise<IncidentResponseDto> {
    return this.incidentsService.retryIncidentSync(
      incidentId,
      body?.target ?? 'all',
    );
  }
}
