<template>
  <button
    class="media-preview-button"
    type="button"
    :aria-label="t('aiCreation.preview')"
    @click.stop="emit('preview')"
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M15 3h6v6"></path>
      <path d="M9 21H3v-6"></path>
      <path d="m21 3-7 7"></path>
      <path d="m3 21 7-7"></path>
    </svg>
  </button>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const emit = defineEmits(['preview'])
</script>

<style lang="scss" scoped>
.media-preview-button {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 5;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 8px;
  padding: 0;
  background: rgb(0 0 0 / 48%);
  color: #ffffff;
  cursor: pointer;
  backdrop-filter: blur(4px);

  &::after {
    position: absolute;
    inset: -6px;
    content: '';
  }

  svg {
    width: 18px;
    height: 18px;
  }

  &:hover {
    background: rgb(0 0 0 / 68%);
  }

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }
}
</style>
