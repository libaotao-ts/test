<template>
  <Teleport to="body" :disabled="inline && visible">
    <div
      v-if="visible"
      class="story-settings"
      :class="{ 'is-inline': inline }"
      role="dialog"
      :aria-modal="inline ? undefined : 'true'"
      :aria-label="$t('story.settings')"
      @click.self="emit('close')"
    >
      <section class="story-settings-panel">
        <header class="story-settings-header">
          <h2>{{ $t('story.settings') }}</h2>
          <button class="story-settings-close pointer" type="button" :aria-label="$t('common.close')" @click="emit('close')">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </header>

        <div class="story-settings-body">
          <section class="story-settings-section">
            <h3>{{ $t('story.settingsPersona') }}</h3>
            <p v-if="personaError" class="story-settings-error">{{ personaError }}</p>
            <div v-if="personas.length" class="story-settings-persona-list">
              <div class="story-settings-persona-options">
                <button
                  v-for="persona in orderedPersonas"
                  :key="persona.uuid"
                  class="story-settings-persona-card pointer"
                  :class="{ 'is-selected': persona.uuid === selectedPersonaId, 'has-default': persona.is_default }"
                  type="button"
                  :disabled="busy || personaLoading"
                  @click="emit('select-persona', persona)"
                >
                  <small v-if="persona.is_default" class="story-settings-persona-default">{{ $t('story.settingsDefault') }}</small>
                  <span class="story-settings-option-avatar">
                    <img v-if="persona.avatar || persona.cover" :src="persona.avatar || persona.cover" alt="" />
                    <span v-else>{{ String(persona.name || '?').slice(0, 1) }}</span>
                  </span>
                  <!-- <small v-if="persona.is_default" class="story-settings-persona-default">{{ $t('story.settingsDefault') }}</small> -->
                  <span class="story-settings-option-copy">
                    <strong>{{ persona.name || persona.original_name || $t('story.settingsUnnamed') }}</strong>
                  </span>
                  <!-- <span v-if="persona.uuid === selectedPersonaId" class="story-settings-check">✓</span> -->
                </button>
              </div>
              <div v-if="selectedPersona" class="story-settings-persona-detail">
                <div class="story-settings-persona-detail-title">✦ {{ $t('story.settingsIntro') }}</div>
                <p>{{ selectedPersona.bio || selectedPersona.description || selectedPersona.persona || $t('story.settingsNoDescription') }}</p>
              </div>
            </div>
            <p v-else-if="personaLoading" class="story-settings-muted">{{ $t('story.settingsLoading') }}</p>
            <p v-else class="story-settings-muted">{{ $t('story.settingsNoPersona') }}</p>
            <!-- 创建人设入口：没有人设时也要能进来；已经有人设时保留，方便继续添加 -->
            <button
              class="story-settings-create-persona pointer"
              type="button"
              :disabled="busy || personaLoading"
              @click="emit('create-persona')"
            >
              <span class="story-settings-create-persona-plus" aria-hidden="true">＋</span>
              <span>{{ $t('persona.createTitle') }}</span>
            </button>
          </section>

          <section class="story-settings-section">
            <div class="story-settings-model-heading">
              <h3>{{ $t('story.settingsModel') }}</h3>
              <button
                class="story-settings-model-button pointer"
                type="button"
                :disabled="busy || modelLoading || !selectedModel"
                @click="emit('open-model')"
              >
                <span class="story-settings-model-mark">✦</span>
                <span class="story-settings-option-copy">
                  <strong>{{ selectedModelName || $t('story.settingsNoModel') }}</strong>
                  <!-- <small>{{ $t('story.settingsChooseModel') }}</small> -->
                </span>
                <span class="story-settings-model-arrow" aria-hidden="true">›</span>
              </button>
            </div>
            <p v-if="modelError" class="story-settings-error">{{ modelError }}</p>
            <p v-else-if="modelLoading" class="story-settings-muted">{{ $t('story.settingsLoading') }}</p>
          </section>

          <section
            class="story-settings-section story-settings-row-section pointer"
            @click="emit('update:auto-scene-image', !autoSceneImage)"
          >
            <div class="story-settings-row-copy">
              <h3>{{ $t('story.settingsAutoImage') }}</h3>
              <p>{{ $t('story.settingsAutoImageHint') }}</p>
            </div>
            <button
              class="story-settings-switch pointer"
              :class="{ 'is-on': autoSceneImage }"
              type="button"
              role="switch"
              :aria-checked="autoSceneImage"
              @click.stop="emit('update:auto-scene-image', !autoSceneImage)"
            >
              <span></span>
            </button>
          </section>

          <!-- <section class="story-settings-section">
            <h3>{{ $t('story.settingsBackground') }}</h3>
            <p class="story-settings-muted">{{ customBackground ? $t('story.settingsCustomBackground') : $t('story.settingsOriginalBackground') }}</p>
            <div class="story-settings-background-actions">
              <label class="story-settings-action story-settings-action-upload pointer" :class="{ 'is-disabled': uploading }">
                <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" :disabled="busy || uploading" @change="onFileChange" />
                <span>{{ uploading ? $t('story.settingsUploading') : $t('story.settingsUpload') }}</span>
              </label>
              <button
                class="story-settings-action story-settings-action-restore pointer"
                type="button"
                :disabled="busy || uploading || !customBackground"
                @click="emit('restore')"
              >
                {{ $t('story.settingsRestore') }}
              </button>
            </div>
            <p v-if="uploadError" class="story-settings-error">{{ uploadError }}</p>
            <p class="story-settings-note">{{ $t('story.settingsSessionOnly') }}</p>
          </section> -->
          <!-- 额外操作（Report / Share / Restart）跟随内容一起滚动，不固定底栏 -->
          <slot name="actions"></slot>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'


const props = defineProps({
  visible: { type: Boolean, default: false },
  inline: { type: Boolean, default: false },
  personas: { type: Array, default: () => [] },
  selectedPersonaId: { type: String, default: '' },
  models: { type: Array, default: () => [] },
  selectedModel: { type: String, default: '' },
  selectedModelName: { type: String, default: '' },
  autoSceneImage: { type: Boolean, default: false },
  customBackground: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  personaLoading: { type: Boolean, default: false },
  modelLoading: { type: Boolean, default: false },
  uploading: { type: Boolean, default: false },
  personaError: { type: String, default: '' },
  modelError: { type: String, default: '' },
  uploadError: { type: String, default: '' }
})

const emit = defineEmits(['close', 'open-model', 'select-persona', 'select-model', 'create-persona', 'update:auto-scene-image', 'upload', 'restore'])
const selectedPersona = computed(() => props.personas.find((persona) => persona.uuid === props.selectedPersonaId) || null)

const personaCreatedAt = (persona) => {
  const value = persona?.createdAt
    ?? persona?.created_at
    ?? persona?.createTime
    ?? persona?.create_time
    ?? persona?.ts
  if (typeof value === 'number') return value
  if (value === undefined || value === null || value === '') return 0
  const numeric = Number(value)
  if (Number.isFinite(numeric)) return numeric
  const parsed = Date.parse(String(value))
  return Number.isFinite(parsed) ? parsed : 0
}

const orderedPersonas = computed(() => props.personas
  .map((persona, index) => ({ persona, index }))
  .sort((left, right) => {
    // 预设人设永远排在自定义人设之前；同一组内保留接口顺序。
    const defaultOrder = Number(Boolean(right.persona.is_default)) - Number(Boolean(left.persona.is_default))
    if (defaultOrder) return defaultOrder
    // 自定义人设按创建时间倒序，越新创建的越靠前。
    const createdOrder = personaCreatedAt(right.persona) - personaCreatedAt(left.persona)
    return createdOrder || left.index - right.index
  })
  .map(({ persona }) => persona))
const fileInput = ref(null)

const onFileChange = (event) => {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (file) emit('upload', file)
}

const onKeydown = (event) => {
  if (props.visible && event.key === 'Escape') emit('close')
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<style lang="scss" scoped>
.story-settings {
  position: fixed;
  inset: 0;
  z-index: 130;
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  background: rgba(0, 0, 0, 0.62);
}

.story-settings-panel {
  display: flex;
  flex-direction: column;
  width: min(100%, 32rem);
  height: 100dvh;
  max-height: none;
  overflow: hidden;
  border-left: 1px solid rgba(255, 255, 255, 0.14);
  background: #242021;
  color: #fff;
  box-shadow: -1rem 0 3rem rgba(0, 0, 0, 0.45);
}

.story-settings-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(env(safe-area-inset-top, 0px) + 1rem) 1.1rem 0.8rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  h2 { margin: 0; font-size: 1.2rem; }
}

.story-settings-close {
  width: 2rem;
  height: 2rem;
  padding: 0.35rem;
  border: 0;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);

  svg { width: 100%; height: 100%; }
}

.story-settings-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 0.25rem 1.1rem calc(env(safe-area-inset-bottom, 0px) + 1.25rem);

  &::-webkit-scrollbar {
    display: none;
  }
}

.story-settings-section {
  padding: 1rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);

  &:last-child { border-bottom: 0; }
  h3 { margin: 0 0 0.65rem; font-size: 0.95rem; font-weight: 600; }
}

.story-settings-persona-list {
  display: grid;
  gap: 0.75rem;
}

// 人设列表下方的「创建人设」入口：没有人设时提供入口，已经有人设时也一直保留
.story-settings-create-persona {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  width: 100%;
  margin-top: 0.7rem;
  padding: 0.6rem 0.75rem;
  border: 1px dashed rgba(255, 239, 99, 0.45);
  border-radius: 0.75rem;
  background: rgba(255, 239, 99, 0.06);
  color: #ffef63;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;

  &:hover:not(:disabled) {
    background: rgba(255, 239, 99, 0.12);
    border-color: rgba(255, 239, 99, 0.8);
  }

  &:disabled {
    opacity: 0.55;
    cursor: default;
  }

  .story-settings-create-persona-plus {
    font-size: 0.95rem;
    line-height: 1;
  }
}

.story-settings-persona-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.55rem;
  max-height: 9rem;
  overflow-y: auto;
  padding: 0.15rem 0.15rem 0.4rem;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 239, 99, 0.5) transparent;
}

.story-settings-persona-options::-webkit-scrollbar { width: 0.35rem; }
.story-settings-persona-options::-webkit-scrollbar-thumb { background: rgba(255, 239, 99, 0.5); border-radius: 999px; }

.story-settings-persona-card {
  display: grid;
  position: relative;
  align-content: center;
  justify-items: center;
  gap: 0.55rem;
  width: 100%;
  height: 8rem;
  min-width: 0;
  padding: 0.65rem 0.4rem;
  border: 1px solid transparent;
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  text-align: center;

  &.is-selected { border-color: rgba(255, 239, 99, 0.8); background: rgba(255, 239, 99, 0.1); }
  &.has-default { padding-top: 1.85rem; }
  &:disabled { opacity: 0.55; cursor: default; }
}

// 「预设」角标绝对定位在右上角，不参与卡片内部的居中排版，
// 这样有没有角标的卡片，头像和名字都能对齐
.story-settings-persona-default {
  position: absolute;
  top: 0.2rem;
  left: 50%;
  max-width: calc(100% - 0.8rem);
  padding: 0 0.35rem;
  overflow: hidden;
  border: 1px solid rgba(255, 239, 99, 0.45);
  border-radius: 999px;
  background: rgba(255, 239, 99, 0.12);
  color: rgba(255, 239, 99, 0.9);
  font-size: 0.62rem;
  line-height: 1.6;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
  transform: translateX(-50%);
}

.story-settings-persona-detail {
  padding: 0.85rem 0.9rem;
  border-radius: 0.8rem;
  background: rgba(255, 255, 255, 0.07);

  .story-settings-persona-detail-title { color: #fff; font-size: 0.95rem; font-weight: 700; }
  p {
    max-height: 7rem;
    margin: 0.55rem 0 0;
    overflow-y: auto;
    color: rgba(255, 255, 255, 0.78);
    font-size: 0.82rem;
    line-height: 1.6;
    white-space: pre-wrap;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 239, 99, 0.5) transparent;

    &::-webkit-scrollbar {
      width: 0.35rem;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 999px;
      background: rgba(255, 239, 99, 0.5);
    }
  }
}

.story-settings-model-heading {
  display: grid;
  gap: 0.65rem;

  h3 { margin-bottom: 0; }
}

.story-settings-model-button {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  min-height: 3.5rem;
  padding: 0.65rem 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  text-align: left;

  &:disabled { opacity: 0.55; cursor: default; }
}

.story-settings-model-arrow {
  margin-left: auto;
  color: #ffef63;
  font-size: 1.8rem;
  line-height: 1;
}

.story-settings-options { display: grid; gap: 0.5rem; }
.story-settings-option {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  min-height: 3.1rem;
  padding: 0.45rem 0.6rem;
  border: 1px solid transparent;
  border-radius: 0.7rem;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  text-align: left;

  &.is-selected { border-color: rgba(255, 239, 99, 0.75); background: rgba(255, 239, 99, 0.1); }
  &:disabled { opacity: 0.55; cursor: default; }
}

.story-settings-option-avatar {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 2.2rem;
  height: 2.2rem;
  overflow: hidden;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #ffef63;
  font-weight: 700;
  img { width: 100%; height: 100%; object-fit: cover; }
}

.story-settings-option-copy { display: grid; flex: 1; gap: 0.12rem; min-width: 0; }
.story-settings-option-copy strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.9rem; }
.story-settings-option-copy small, .story-settings-muted, .story-settings-note { color: rgba(255, 255, 255, 0.55); font-size: 0.76rem; }
.story-settings-check { color: #ffef63; font-size: 1.1rem; }
.story-settings-model-mark { width: 2.2rem; color: #ffef63; text-align: center; }
.story-settings-error { margin: 0.45rem 0; color: #ff9b9b; font-size: 0.78rem; }
.story-settings-muted { margin: 0; }
.story-settings-note { margin: 0.7rem 0 0; }

.story-settings-row-section { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.story-settings-row-copy { flex: 1; }
.story-settings-row-copy p { margin: 0; color: rgba(255, 255, 255, 0.55); font-size: 0.76rem; }
.story-settings-switch { position: relative; flex: 0 0 auto; width: 3.3rem; height: 1.85rem; padding: 0.2rem; border: 0; border-radius: 999px; background: #777; }
// 用 inset-inline-start 定位滑块：LTR 从左边起、RTL 自动从右边起，
// 开态往 inline-end 移动，阿拉伯语下不会把滑块推出轨道。
.story-settings-switch span { position: absolute; top: 0.2rem; inset-inline-start: 0.2rem; width: 1.45rem; height: 1.45rem; border-radius: 50%; background: #fff; transition: inset-inline-start 0.2s ease; }
.story-settings-switch.is-on { background: #d7b83f; }
.story-settings-switch.is-on span { inset-inline-start: calc(100% - 1.65rem); }
.story-settings-switch:disabled { opacity: 0.5; }
.story-settings-background-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-top: 0.8rem;
}

.story-settings-action {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 2.9rem;
  min-height: 2.9rem;
  margin: 0;
  padding: 0.55rem 0.8rem;
  border: 1px solid rgba(255, 239, 99, 0.52);
  border-radius: 0.7rem;
  background: rgba(255, 239, 99, 0.06);
  color: #ffef63;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  appearance: none;
  -webkit-appearance: none;
  transition: background-color 0.18s ease, border-color 0.18s ease, opacity 0.18s ease;
}

.story-settings-action-upload:hover {
  background: rgba(255, 239, 99, 0.13);
  border-color: rgba(255, 239, 99, 0.85);
}

.story-settings-action-restore {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.035);
  color: rgba(255, 255, 255, 0.65);
}

.story-settings-action-restore:not(:disabled):hover {
  border-color: rgba(255, 255, 255, 0.45);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.story-settings-action input { display: none; }
.story-settings-action:disabled, .story-settings-action.is-disabled { opacity: 0.42; cursor: default; }

.story-settings.is-inline {
  position: relative;
  inset: auto;
  z-index: auto;
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  padding: 0;
  background: transparent;
}

.story-settings.is-inline .story-settings-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  max-height: none;
  border: 0;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0;
  box-shadow: none;
}

.story-settings.is-inline .story-settings-header {
  padding-top: calc(env(safe-area-inset-top, 0px) + 1rem);
}

.story-settings.is-inline .story-settings-body {
  flex: 1 1 auto;
  min-height: 0;
  max-height: none;
  overflow-y: auto;
}

.story-settings.is-inline .story-settings-close {
  display: none;
}


@media (max-width: 767px) {
  // 窄屏侧栏本身已经是全屏浮层，设定内容跟着铺满，不再做成底部小抽屉。
  // 顶部安全区由侧栏的资料头承担，这里不重复留白。
  .story-settings.is-inline .story-settings-header {
    padding-top: 1rem;
  }
}

@media (min-width: 768px) {
  .story-settings:not(.is-inline) .story-settings-panel {
    width: min(32rem, 42vw);
    border-radius: 1rem 0 0 1rem;
  }
}
</style>
