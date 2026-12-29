import type { INestApplication } from '@nestjs/common';
import { BusinessErrorFilter } from '../common/filters/business-error-filter.js';

export function configureApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new BusinessErrorFilter());
}
