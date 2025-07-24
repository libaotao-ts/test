<template>
  <div class="sentinel" ref="sentinelRef" :class="classList">
    <slot :has-more="hasMore" :is-loading="isLoading"></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef, watch } from 'vue';

const props = defineProps < {
  hasMore: boolean | undefined;
  isLoading: boolean | undefined;
  root?: HTMLElement;
  rootMargin?: string;
  threshold?: number;
} > ();

let sentinel: IntersectionObserver | null = null;
const sentinelRef = shallowRef < HTMLElement | null > (null);

const emit = defineEmits < {
  (e: 'loadMore'): void;
}> ();

const classList = computed(() => {
  return {
    'sentinel-loading': props.isLoading,
    'sentinel-no-more': !props.hasMore,
  }
})

// bug修复（当hasMore由undefined或false变为true, 此时哨位仍在视口中, 不会触发loadMore
watch(() => props.hasMore, (newVal: boolean, oldVal: boolean | undefined) => {
  if (!oldVal && newVal) {
    onUnexpectedHasMoreChange()
  }
})

onMounted(() => {
  sentinel = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        onIntersecting();
      }
    });
  }, {
    root: props.root || null,
    rootMargin: props.rootMargin || '0px',
    threshold: props.threshold || 0.01,
  });
  sentinel.observe(sentinelRef.value!);
})

onUnmounted(() => {
  sentinel?.disconnect();
})

const onIntersecting = () => {
  if (props.hasMore && !props.isLoading) {
    emit('loadMore');
  }
}

const onUnexpectedHasMoreChange = () => {
  if (props.hasMore && !props.isLoading) {
    emit('loadMore');
  }
}
</script>

<style lang="scss" scoped>
.sentinel {
  width: 100%;
  height: 10px;

  &-loading {
    background-color: red;
  }

  &-no-more {
    background-color: blue;
  }
}
</style>
