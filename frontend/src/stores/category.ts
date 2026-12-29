import { defineStore } from 'pinia';
import { ref } from 'vue';
import { listCategories } from '@/services/category';
import type { Category } from '@/types/journal';

export const useCategoryStore = defineStore('category', () => {
  const categories = ref<Category[]>([]);
  const loading = ref(false);
  const error = ref('');

  async function load() {
    if (categories.value.length || loading.value) return;
    loading.value = true;
    error.value = '';
    try {
      categories.value = await listCategories();
    } catch (e) {
      error.value = (e as Error).message;
    } finally {
      loading.value = false;
    }
  }

  return { categories, loading, error, load };
});
