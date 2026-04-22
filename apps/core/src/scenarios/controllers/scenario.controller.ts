import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { ScenarioService } from '../services/scenario.service';
import {
  RunScenarioDTO,
  RunScenarioResponseDTO,
  ScenarioResultDTO,
  ScenarioParamsDTO,
  ScenarioIdParamsDTO,
  ErrorResponseDTO,
} from '../dtos/scenario.dtos';

@ApiTags('scenarios')
@Controller('api/scenarios')
export class ScenarioController {
  constructor(private readonly scenarioService: ScenarioService) {}

  @Post(':type/run')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Run a scenario',
    description:
      'Starts execution of a specific scenario type and returns immediately with scenario details',
  })
  @ApiParam({
    name: 'type',
    description: 'Type of scenario to run',
    enum: [
      'success',
      'validation_error',
      'system_error',
      'slow_request',
      'teapot',
    ],
  })
  @ApiBody({
    type: RunScenarioDTO,
    description: 'Optional scenario configuration',
    required: false,
  })
  @ApiResponse({
    status: 202,
    description: 'Scenario started successfully',
    type: RunScenarioResponseDTO,
  })
  @ApiResponse({
    status: 418,
    description: "I'm a teapot (Easter egg)",
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid scenario type or request data',
    type: ErrorResponseDTO,
  })
  async runScenario(
    @Param() params: ScenarioParamsDTO,
    @Body() body: RunScenarioDTO = {},
  ): Promise<RunScenarioResponseDTO> {
    const result = await this.scenarioService.runScenario({
      type: params.type,
      ...body,
    });

    if (params.type === 'teapot') {
      throw new HttpException(
        {
          signal: 42,
          message: "I'm a teapot",
          scenarioId: result.id,
        },
        418,
      );
    }

    return result;
  }

  @Get()
  @ApiOperation({
    summary: 'Get scenario history',
    description:
      'Returns a list of recent scenarios with their execution results',
  })
  @ApiResponse({
    status: 200,
    description: 'List of scenarios retrieved successfully',
    type: [ScenarioResultDTO],
  })
  async getScenarios(): Promise<ScenarioResultDTO[]> {
    return this.scenarioService.getScenarios();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get scenario details',
    description:
      'Returns detailed information about a specific scenario by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the scenario',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Scenario details retrieved successfully',
    type: ScenarioResultDTO,
  })
  @ApiResponse({
    status: 404,
    description: 'Scenario not found',
    type: ErrorResponseDTO,
  })
  async getScenario(
    @Param() params: ScenarioIdParamsDTO,
  ): Promise<ScenarioResultDTO> {
    const scenario = await this.scenarioService.getScenario(params.id);
    return scenario;
  }
}
