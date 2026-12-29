import type { Category } from '../types/journal';
import { api } from './api';

export function listCategories() {
  return api<Category[]>('/categories');
}
