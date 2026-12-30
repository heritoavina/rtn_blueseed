import type { Direction } from '../../journal/entities/journal-entity.js';

export interface Category {
  id: string;
  name: string;
  /** Étiquette imposée à toutes les lignes ; null : à choisir à la saisie. */
  defaultDirection: Direction | null;
}
