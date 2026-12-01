<template>
  <footer class="st-sidebar__footer">
    <slot />
  </footer>
</template>

<style scoped>
@layer components {
  .st-sidebar__footer {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    min-width: 0;
    padding: 10px;
    border-top: var(--st-line-width) solid var(--st-edge);
  }
}
</style>
