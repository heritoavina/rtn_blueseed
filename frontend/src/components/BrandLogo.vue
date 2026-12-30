<template>
  <svg :width="size" :height="size" viewBox="0 0 100 100" role="img" aria-label="rtn">
    <g fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="45" stroke-width="7" />
      <circle cx="50" cy="50" r="35" stroke-width="2" />
    </g>
    <path fill="#E8B84B" d="M30 45h40v8H30zM30 59h40v4H30z" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 40 });
</script>
