<template>
  <header class="st-frame-header st-sidebar__header">
    <slot />
  </header>
</template>

<style scoped>
@layer components {
  .st-sidebar__header {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
  }
}
</style>
