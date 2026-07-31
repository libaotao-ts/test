<template>
  <div class="reference-uploader" :aria-required="required">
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
          <span aria-hidden="true">＋</span>
          {{ $t('aiCreation.uploadFormats') }}
        </button>

        <div v-if="previewFor(slotIndex)" class="slot-actions">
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

        <p v-if="uploading[slotIndex]" class="slot-status">
          {{ $t('aiCreation.uploading') }}
        </p>
        <div v-else-if="errors[slotIndex]" class="slot-error" role="alert">
          <p>{{ errors[slotIndex] }}</p>
          <button
            v-if="pendingFiles.has(slotIndex)"
            type="button"
            :aria-label="$t('aiCreation.retryReferenceImage', { number: slotIndex + 1 })"
            @click="upload(slotIndex, pendingFiles.get(slotIndex))"
          >
            {{ $t('aiCreation.retry') }}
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

const slotIndexes = computed(() =>
  Array.from({ length: Math.max(1, Number(props.max) || 1) }, (_, index) => index)
)
const hasUploading = computed(() => Object.values(uploading.value).some(Boolean))

const previewFor = index => previews.value[index] || props.modelValue[index] || ''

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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.reference-slot {
  position: relative;
  min-height: 190px;
  overflow: hidden;
  border: 1px dashed #4a4a55;
  border-radius: 14px;
  background: #16161c;

  > img {
    display: block;
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
  }
}

.empty-slot {
  width: 100%;
  min-height: 190px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 0;
  background: transparent;
  color: #a7a7b0;
  font: inherit;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: -3px;
  }

  span {
    color: #f4c680;
    font-size: 32px;
  }
}

.slot-actions {
  display: flex;
  gap: 8px;
  padding: 10px;

}

.slot-actions button,
.slot-error button {
  min-width: 44px;
  min-height: 44px;
  border: 1px solid #3b3b45;
  border-radius: 8px;
  padding: 6px 10px;
  background: #25252c;
  color: #ffffff;
  font: inherit;

  &:focus-visible {
    outline: 2px solid #f4c680;
    outline-offset: 2px;
  }
}

.slot-status,
.slot-error {
  margin: 0;
  padding: 0 10px 10px;
  color: #a7a7b0;
  font-size: 13px;
}

.slot-error {
  color: #ff9f9f;

  p {
    margin: 0 0 8px;
  }
}
</style>
