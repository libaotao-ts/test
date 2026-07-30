<template>
  <dialog ref="dialog" class="generation-preview" aria-label="Generation preview" @cancel="closeDialog" @close="closed">
    <button class="close-button" type="button" aria-label="Close preview" @click="closeDialog">×</button>
    <img
      v-if="task?.mediaType === MEDIA_TYPE.IMAGE && mediaUrl"
      :key="mediaReloadKey"
      :src="mediaUrl"
      :alt="`Generated image ${task.clientId}`"
      @error="mediaError = true"
    />
    <video
      v-else-if="task?.mediaType === MEDIA_TYPE.VIDEO && mediaUrl"
      :key="mediaReloadKey"
      :src="mediaUrl"
      :poster="task.posterUrl"
      controls
      playsinline
      preload="metadata"
      @error="mediaError = true"
    ></video>
    <p v-else>No preview is available.</p>
    <button v-if="mediaError" type="button" @click="reload">Reload</button>
  </dialog>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { MEDIA_TYPE } from '../aiCreationModels.mjs'

const props = defineProps({
  task: { type: Object, default: null },
  open: { type: Boolean, default: false }
})
const emit = defineEmits(['close', 'reload-media'])
const dialog = ref(null)
const opener = ref(null)
const mediaError = ref(false)
const mediaReloadKey = ref(0)
const mediaUrl = computed(() =>
  props.task?.resultUrl || (props.task?.mediaType === MEDIA_TYPE.IMAGE ? props.task.posterUrl : '')
)

const restoreFocus = () => opener.value?.focus?.()
const closed = () => {
  if (props.open) emit('close')
  restoreFocus()
}
const closeDialog = event => {
  event?.preventDefault()
  if (dialog.value?.open) dialog.value.close()
  else closed()
}
const reload = () => {
  mediaError.value = false
  mediaReloadKey.value += 1
  emit('reload-media', props.task)
}

watch(
  () => props.open,
  async isOpen => {
    if (isOpen) {
      opener.value = document.activeElement
      mediaError.value = false
      await nextTick()
      if (!dialog.value.open) dialog.value.showModal()
    } else if (dialog.value?.open) {
      dialog.value.close()
    }
  }
)

onBeforeUnmount(() => {
  if (dialog.value?.open) dialog.value.close()
})
</script>

<style lang="scss" scoped>
.generation-preview { width: min(900px, calc(100vw - 32px)); max-height: min(90dvh, 900px); border: 1px solid #34343d; border-radius: 14px; padding: 44px 20px 20px; background: #111116; color: #fff; }
.generation-preview::backdrop { background: rgb(0 0 0 / 75%); }
.generation-preview img, .generation-preview video { display: block; max-width: 100%; max-height: calc(90dvh - 90px); margin: 0 auto; }
.close-button { position: absolute; top: 10px; right: 12px; border: 0; background: transparent; color: #fff; font-size: 28px; line-height: 1; }
</style>
