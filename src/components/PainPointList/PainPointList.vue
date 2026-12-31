<script setup>
/**
 * PainPointList — ranked pain points with severity labels.
 * Props: `items` — [{ title, severity: 'High'|'Medium'|'Low', detail }].
 */
defineProps({
  items: { type: Array, required: true },
});
</script>

<template>
  <ul class="pain-point-list">
    <li v-for="item in items" :key="item.title">
      <strong>{{ item.title }}</strong>
      <span class="pain-point-list__severity">{{ item.severity }}</span>
      <p>{{ item.detail }}</p>
    </li>
  </ul>
</template>

<style scoped lang="scss" src="./PainPointList.scss"></style>
