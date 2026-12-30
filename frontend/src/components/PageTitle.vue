<template>
  <!-- Le titre de la page s'affiche dans la barre du haut, comme dans Odoo. -->
  <Teleport defer to="#top-title">
    <h1 class="page-title"><slot /></h1>
  </Teleport>
</template>
