import type { INestApplication } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { BusinessErrorFilter } from '../common/filters/business-error-filter.js';

export function configureApp(app: INestApplication) {
  app.use(refuseOtherSites);
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new BusinessErrorFilter());
}

/**
 * Un autre site ne peut rien faire écrire à un navigateur connecté. L'en-tête est posé par le
 * navigateur et une page ne peut pas le falsifier ; hors navigateur, il est absent.
 */
export function refuseOtherSites(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const site = request.headers['sec-fetch-site'];
  const reads = ['GET', 'HEAD'].includes(request.method);
  if (reads || !site || site === 'same-origin' || site === 'none')
    return next();
  response.status(403).json({ message: 'Requête refusée : autre site.' });
}
