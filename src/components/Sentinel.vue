<template>
  <div class="sentinel" ref="sentinelRef" :class="sentinelClassList">
    <slot :hasMore="hasMore" :isLoading="isLoading"></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef, watch } from 'vue';

const props = defineProps<{
  hasMore: boolean | undefined;
  isLoading: boolean | undefined;
  setIsLoading: (isLoading: boolean) => void;
  loadMore: () => Promise<void>;
  root?: HTMLElement;
  rootMargin?: string;
  threshold?: number;
}>();

let sentinel: IntersectionObserver | null = null;
let nextLoadMoreCheckTimeout: ReturnType<typeof setTimeout> | null = null;
const sentinelRef = shallowRef<HTMLElement | null>(null);

const emit = defineEmits<{
  (e: 'loadMoreError', error: Error): void;
}>();

const sentinelClassList = computed(() => {
  return {
    'sentinel-loading': props.isLoading,
    'sentinel-no-more': !props.hasMore,
  }
})

// bug修复（当hasMore由undefined或false变为true, 此时哨位仍在视口中, 不会触发loadMore
watch(() => props.hasMore, (newVal: boolean | undefined, oldVal: boolean | undefined) => {
  if (!oldVal && newVal) {
    onUnexpectedHasMoreChange()
  }
})

onMounted(() => {
  addSentinel()
})

onUnmounted(() => {
  sentinel?.disconnect();
  // 清理定时器
  if (nextLoadMoreCheckTimeout) {
    clearTimeout(nextLoadMoreCheckTimeout);
    nextLoadMoreCheckTimeout = null;
  }
})

const addSentinel = () => {
  if (sentinelRef.value) {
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
    sentinel.observe(sentinelRef.value);
  }
  return sentinel
}

const loadMoreWrapper = async () => {
  // 双重检查，防止并发调用
  if (!props.hasMore || props.isLoading) {
    return;
  }

  try {
    await props.loadMore()
    props.setIsLoading(true)

    // 延迟重新检查，避免立即重复触发, 给DOM更新完成时间
    // nextLoadMoreCheckTimeout = setTimeout(() => {
    //   // 再次检查条件，防止竞态条件
    //   if (!props.hasMore || props.isLoading || !sentinelRef.value) {
    //     return;
    //   }

    //   const isStillIntersecting = isElementInViewport(sentinelRef.value, props.root);
    //   if (isStillIntersecting) {
    //     loadMoreWrapper()
    //   }
    // }, 1000)
  } catch (error) {
    emit('loadMoreError', error instanceof Error ? error : new Error(String(error)))
  } finally {
    props.setIsLoading(false)
  }
}

const onIntersecting = () => {
  if (nextLoadMoreCheckTimeout) {
    clearTimeout(nextLoadMoreCheckTimeout)
    nextLoadMoreCheckTimeout = null;
  }
  loadMoreWrapper()
}

const onUnexpectedHasMoreChange = () => {
  if (nextLoadMoreCheckTimeout) {
    clearTimeout(nextLoadMoreCheckTimeout)
    nextLoadMoreCheckTimeout = null;
  }
  loadMoreWrapper()
}

// 辅助函数：检测元素是否在视口中
const isElementInViewport = (element: HTMLElement | null, root?: HTMLElement | null): boolean => {
  if (!element) {
    return false;
  }
  
  const rect = element.getBoundingClientRect();

  if (root) {
    const rootRect = root.getBoundingClientRect();
    return (
      rect.top < rootRect.bottom &&
      rect.bottom > rootRect.top &&
      rect.left < rootRect.right &&
      rect.right > rootRect.left
    );
  } else {
    // 相对于视口检测
    return (
      rect.top < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.right > 0
    );
  }
}
</script>

<style lang="scss" scoped>
.sentinel {
  width: 100%;
  height: 10px;
  margin-top: 10px;
  margin-bottom: 5px;

  &-loading {
    background-color: red;
  }

  &-no-more {
    background-color: blue;
  }
}
</style>
