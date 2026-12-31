import { BusinessError } from '../../../common/errors/business-error.js';
import {
  DIRECTIONS,
  type Direction,
} from '../../journal/entities/journal-entity.js';
import {
  checkPeriod,
  type GroupBy,
  type OperationFilter,
} from '../../report/entities/report-entity.js';

/** Paramètres d'adresse reçus des outils : tout est vérifié avant usage. */
export type Query = Record<string, unknown>;

const invalid = (message: string): never => {
  throw new BusinessError('invalid', message);
};

export function text(query: Query, name: string) {
  const value = query[name];
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || value.length > 200)
    invalid(`Paramètre « ${name} » invalide.`);
  return value as string;
}

export function integer(query: Query, name: string) {
  const value = text(query, name);
  if (value === undefined) return undefined;
  if (!/^\d{1,13}$/.test(value))
    invalid(`« ${name} » doit être un nombre entier.`);
  return Number(value);
}

export function oneOf<T extends string>(
  query: Query,
  name: string,
  values: readonly T[],
) {
  const value = text(query, name);
  if (value !== undefined && !values.includes(value as T)) {
    invalid(`« ${name} » accepte : ${values.join(', ')}.`);
  }
  return value as T | undefined;
}

export const GROUPS: readonly GroupBy[] = [
  'day',
  'week',
  'month',
  'category',
  'direction',
  'author',
];

export function operationFilter(query: Query): OperationFilter {
  return {
    ...checkPeriod(query['from'], query['to']),
    categoryId: text(query, 'categoryId'),
    direction: oneOf<Direction>(query, 'direction', DIRECTIONS),
    min: integer(query, 'min'),
    max: integer(query, 'max'),
    q: text(query, 'q'),
  };
}
