<template>
  <KeepAlive :max="3">
    <component
      v-if="component"
      :is="component"
      :key="`story-scene-${sessionId}`"
    />
  </KeepAlive>
</template>

<script setup>
defineProps({
  component: { type: [Object, Function], default: null },
  sessionId: { type: String, default: '' }
})
</script>
