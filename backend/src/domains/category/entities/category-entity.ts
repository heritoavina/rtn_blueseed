import type { Direction } from '../../journal/entities/journal-entity.js';

export interface Category {
  id: string;
  name: string;
  /** null : à choisir à la saisie. */
  defaultDirection: Direction | null;
}
