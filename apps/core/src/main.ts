import { CORE_API } from 'config';
import { bootstrap } from '../../bootstrap';
import { SERVICES } from '../../services.enum';

import { CoreModule } from './core.module';

void bootstrap(SERVICES.CORE, CoreModule, CORE_API.PORT, 'api/v1/core');
