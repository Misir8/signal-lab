import { Module } from '@nestjs/common';
import { ScenarioController } from './controllers/scenario.controller';
import { ScenarioService } from './services/scenario.service';
import { ScenarioRepository } from './repositories/scenario.repository';
import { ObservabilityModule } from '@libs/observability';

@Module({
  imports: [ObservabilityModule],
  controllers: [ScenarioController],
  providers: [ScenarioService, ScenarioRepository],
})
export class ScenarioModule {}
