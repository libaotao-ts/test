<template>
  <div
    class="reference-uploader"
    :class="{ 'is-multiple': slotIndexes.length > 1 }"
    :aria-required="required"
  >
    <input
      ref="fileInput"
      class="native-file-input"
      type="file"
      accept="image/png,image/jpeg"
      tabindex="-1"
      @change="handleFileChange"
    />

    <div class="reference-slots">
      <article v-for="slotIndex in slotIndexes" :key="slotIndex" class="reference-slot">
        <img
          v-if="previewFor(slotIndex)"
          class="reference-preview"
          :src="previewFor(slotIndex)"
          :alt="$t('aiCreation.referenceImageNumber', { number: slotIndex + 1 })"
        />
        <button
          v-else
          class="empty-slot"
          type="button"
          :disabled="hasUploading"
          :aria-label="$t('aiCreation.uploadReferenceImage', { number: slotIndex + 1 })"
          @click="openPicker(slotIndex)"
        >
          <span class="empty-slot-icon" aria-hidden="true">＋</span>
          <span class="empty-slot-label">{{ $t('aiCreation.uploadFormats') }}</span>
        </button>

        <div
          v-if="previewFor(slotIndex) && !uploading[slotIndex] && !errors[slotIndex]"
          class="slot-actions"
        >
          <button
            type="button"
            :aria-label="$t('aiCreation.replaceReferenceImage', { number: slotIndex + 1 })"
            :disabled="hasUploading"
            @click="openPicker(slotIndex)"
          >
            {{ $t('aiCreation.replace') }}
          </button>
          <button
            type="button"
            :aria-label="$t('aiCreation.removeReferenceImage', { number: slotIndex + 1 })"
            :disabled="hasUploading"
            @click="remove(slotIndex)"
          >
            {{ $t('aiCreation.remove') }}
          </button>
        </div>

        <div
          v-if="uploading[slotIndex]"
          class="slot-overlay slot-status"
          role="status"
          aria-live="polite"
        >
          <div
            v-if="prefersReducedMotion"
            class="reduced-motion-loader"
            aria-hidden="true"
          >
            ✦
          </div>
          <div
            v-else
            :ref="element => setLottieRef(element, slotIndex)"
            class="upload-loader"
            aria-hidden="true"
          ></div>
          <p>{{ $t('aiCreation.uploading') }}</p>
        </div>
        <div
          v-else-if="errors[slotIndex]"
          class="slot-overlay slot-error"
          role="alert"
        >
          <p>{{ errors[slotIndex] }}</p>
          <button
            v-if="pendingFiles.has(slotIndex)"
            type="button"
            :aria-label="$t('aiCreation.retryReferenceImage', { number: slotIndex + 1 })"
            @click="upload(slotIndex, pendingFiles.get(slotIndex))"
          >
            {{ $t('aiCreation.retry') }}
          </button>
          <button
            v-else
            type="button"
            :aria-label="$t('aiCreation.uploadReferenceImage', { number: slotIndex + 1 })"
            @click="openPicker(slotIndex)"
          >
            {{ $t('aiCreation.replace') }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { uploadImage } from '@/utils/api'
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import lottie from 'lottie-web'
import starLoaderAnimation from '@/assets/anims/star-loader.json'
import {
  applyUploadedReference,
  removeReference,
  resolveSequentialSlot,
  runReferenceUpload,
  validateReferenceFile
} from '@/utils/aiCreation/aiReferenceUploaderModels'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  max: { type: Number, default: 1 },
  required: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'uploading-change'])
const { t } = useI18n()

const fileInput = ref(null)
const activeSlot = ref(0)
const previews = ref({})
const errors = ref({})
const uploading = ref({})
const pendingFiles = new Map()
const objectUrls = new Map()
const lottieInstances = new Map()
const prefersReducedMotion = typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const slotIndexes = computed(() =>
  Array.from({ length: Math.max(1, Number(props.max) || 1) }, (_, index) => index)
)
const hasUploading = computed(() => Object.values(uploading.value).some(Boolean))

const previewFor = index => previews.value[index] || props.modelValue[index] || ''

// Vue 条件渲染会替换容器；每个槽位只保留一个 Lottie 实例并及时销毁旧实例。
const setLottieRef = (element, index) => {
  const current = lottieInstances.get(index)
  if (current?.element === element) return
  if (current) current.animation.destroy()
  if (!element) {
    lottieInstances.delete(index)
    return
  }

  const animation = lottie.loadAnimation({
    container: element,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    animationData: starLoaderAnimation
  })
  lottieInstances.set(index, { element, animation })
}

const updateUploading = (index, value) => {
  uploading.value = { ...uploading.value, [index]: value }
  emit('uploading-change', Object.values(uploading.value).some(Boolean))
}

const revokePreview = index => {
  const url = objectUrls.get(index)
  if (url && typeof URL !== 'undefined') URL.revokeObjectURL(url)
  objectUrls.delete(index)
  const next = { ...previews.value }
  delete next[index]
  previews.value = next
}

const setError = (index, message) => {
  errors.value = { ...errors.value, [index]: message }
}

const clearError = index => {
  const next = { ...errors.value }
  delete next[index]
  errors.value = next
}

const openPicker = index => {
  activeSlot.value = resolveSequentialSlot(props.modelValue, index, props.max)
  if (!fileInput.value) return
  fileInput.value.value = ''
  fileInput.value.click()
}

const upload = async(index, file) => {
  if (!file || uploading.value[index]) return
  clearError(index)
  const validationError = validateReferenceFile(file)
  if (validationError) {
    pendingFiles.delete(index)
    setError(index, t(validationError))
    return
  }

  const isNewFile = pendingFiles.get(index) !== file
  pendingFiles.set(index, file)
  if (isNewFile) {
    // 上传开始即展示本地预览；重试同一文件时复用预览，避免画面闪烁。
    revokePreview(index)
    if (typeof URL !== 'undefined') {
      const objectUrl = URL.createObjectURL(file)
      objectUrls.set(index, objectUrl)
      previews.value = { ...previews.value, [index]: objectUrl }
    }
  }

  updateUploading(index, true)
  const result = await runReferenceUpload({
    file,
    upload: async uploadFile => {
      const formData = new FormData()
      formData.append('image', uploadFile)
      return uploadImage(formData)
    }
  })

  if (result.url) {
    emit(
      'update:modelValue',
      applyUploadedReference(props.modelValue, index, result.url, props.max)
    )
    pendingFiles.delete(index)
    revokePreview(index)
  } else {
    setError(index, t(result.errorKey || 'common.unexpectedErrorTryLater'))
    if (!result.retryable) pendingFiles.delete(index)
  }
  updateUploading(index, false)
}

const handleFileChange = event => {
  const file = event.target.files?.[0]
  if (!file) return
  const index = activeSlot.value
  void upload(index, file)
}

// 删除前一个槽位后同步压缩所有临时状态，保证第二张图不会残留在错误索引。
const shiftObjectAfterRemoval = (source, removedIndex) =>
  Object.fromEntries(
    Object.entries(source).flatMap(([key, value]) => {
      const index = Number(key)
      if (index === removedIndex) return []
      return [[index > removedIndex ? index - 1 : index, value]]
    })
  )

const shiftMapAfterRemoval = (map, removedIndex) => {
  const entries = [...map.entries()]
  map.clear()
  for (const [index, value] of entries) {
    if (index === removedIndex) continue
    map.set(index > removedIndex ? index - 1 : index, value)
  }
}

const remove = index => {
  revokePreview(index)
  previews.value = shiftObjectAfterRemoval(previews.value, index)
  errors.value = shiftObjectAfterRemoval(errors.value, index)
  uploading.value = shiftObjectAfterRemoval(uploading.value, index)
  shiftMapAfterRemoval(pendingFiles, index)
  shiftMapAfterRemoval(objectUrls, index)
  emit('update:modelValue', removeReference(props.modelValue, index))
  emit('uploading-change', hasUploading.value)
}

onBeforeUnmount(() => {
  for (const { animation } of lottieInstances.values()) animation.destroy()
  lottieInstances.clear()
  for (const index of objectUrls.keys()) revokePreview(index)
})
</script>

<style lang="scss" scoped>
.native-file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.reference-slots {
  display: flex;
  width: 100%;
  gap: 12px;
}

.reference-uploader.is-multiple .reference-slots {
  gap: 16px;
}

.reference-slot {
  position: relative;
  box-sizing: border-box;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border: 1px dashed #4a4a55;
  border-radius: 14px;
  background: #16161c;
}

.reference-uploader.is-multiple .reference-slot {
  flex: 0 0 calc((100% - 16px) / 2);
  width: calc((100% - 16px) / 2);
  aspect-ratio: 1;
}

.reference-preview {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.empty-slot {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 0;
  background: transparent;
  color: #a7a7b0;
  font: inherit;
  line-height: 1.4;
  text-align: center;
  white-space: normal;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: -3px;
  }

}

.empty-slot-icon {
  color: #f4c680;
  font-size: 32px;
}

.empty-slot-label {
  max-width: 100%;
  overflow-wrap: anywhere;
}

.reference-uploader.is-multiple .empty-slot {
  padding: 12px 8px;
}

.reference-uploader.is-multiple .empty-slot-label {
  font-size: 13px;
}

.slot-actions {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 2;
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 8px 10px;
  background: linear-gradient(180deg, transparent, rgb(0 0 0 / 78%));
  backdrop-filter: blur(2px);
}

.slot-actions button,
.slot-error button {
  flex: 1;
  min-width: 44px;
  min-height: 44px;
  border: 1px solid #3b3b45;
  border-radius: 10px;
  padding: 6px 10px;
  background: rgb(37 37 44 / 88%);
  color: #ffffff;
  font: inherit;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }
}

.slot-overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgb(0 0 0 / 48%);
  backdrop-filter: blur(2px);
  text-align: center;
}

.slot-status,
.slot-error {
  margin: 0;
  color: #ffffff;
  font-size: 14px;
}

.slot-status p {
  margin: 8px 0 0;
}

.upload-loader {
  width: 64px;
  height: 40px;
  overflow: hidden;
}

.reduced-motion-loader {
  color: #f4c680;
  font-size: 32px;
  line-height: 1;
}

.slot-error {
  color: #ff9f9f;

  p {
    max-width: 320px;
    margin: 0 0 12px;
  }

  button {
    flex: none;
    min-width: 96px;
  }
}

@media (max-width: 520px) {
  .reference-slots {
    gap: 8px;
  }

  .reference-uploader.is-multiple .reference-slots {
    gap: 12px;
  }

  .reference-uploader.is-multiple .reference-slot {
    flex-basis: calc((100% - 12px) / 2);
    width: calc((100% - 12px) / 2);
  }

  .reference-uploader.is-multiple .empty-slot-label {
    max-width: 110px;
    font-size: 12px;
  }

  .slot-actions {
    gap: 6px;
    padding: 6px;
  }

  .slot-actions button {
    padding: 4px 6px;
    font-size: 13px;
  }
}
</style>
