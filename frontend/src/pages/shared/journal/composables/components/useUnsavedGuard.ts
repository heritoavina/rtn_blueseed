import { ref } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, type RouteLocationNormalized } from 'vue-router';

/** Demande avant de quitter la rubrique ou la journée avec une ligne non enregistrée. */
export function useUnsavedGuard(settle: () => Promise<unknown>, unsaved: () => boolean) {
  const asking = ref(false);
  let answer: ((leave: boolean) => void) | undefined;

  async function guard(to: RouteLocationNormalized) {
    // Session perdue ou déconnexion confirmée : ne rien retenir.
    if (to.path === '/login') return true;
    await settle();
    if (!unsaved()) return true;
    asking.value = true;
    return new Promise<boolean>((resolve) => (answer = resolve));
  }
  onBeforeRouteLeave(guard);
  onBeforeRouteUpdate(guard);

  function reply(leave: boolean) {
    asking.value = false;
    answer?.(leave);
    answer = undefined;
  }
  return { asking, reply };
}
