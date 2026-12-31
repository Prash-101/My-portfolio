<script setup>
/** FlowSteps — user-flow steps as connected pills. Props: `steps` (strings). */
defineProps({
  steps: { type: Array, required: true },
});
</script>

<template>
  <ol class="flow-steps">
    <li v-for="step in steps" :key="step">{{ step }}</li>
  </ol>
</template>

<style scoped lang="scss" src="./FlowSteps.scss"></style>
