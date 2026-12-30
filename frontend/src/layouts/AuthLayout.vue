<template>
  <q-layout view="hHh lpR fFf">
    <q-page-container class="auth">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<style lang="scss">
.auth {
  min-height: 100vh;
  background: var(--ink);

  .sheet {
    width: min(420px, 100%);
    padding: 32px;
    background: var(--paper);
    border-top: 10px solid var(--straw);
    border-radius: 4px;
  }
}
</style>
