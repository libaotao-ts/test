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
          <section class="story-settings-section story-settings-persona-section">
            <h3>{{ $t('story.settingsPersona') }}</h3>
            <p v-if="personaError" class="story-settings-error">{{ personaError }}</p>
            <p v-if="personaLoading" class="story-settings-muted">{{ $t('story.settingsLoading') }}</p>
            <PersonaCurrent
              v-else
              :current-persona="selectedPersona"
              :personas="personaSwitcherList"
              :disabled="busy || personaLoading"
              @select-persona="emit('select-persona', $event)"
              @create-persona="emit('create-persona')"
              @edit-persona="emit('edit-persona', $event)"
            />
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
import { computed, onBeforeUnmount, onMounted } from 'vue'
import PersonaCurrent from '@/components/persona/PersonaCurrent.vue'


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

const emit = defineEmits(['close', 'open-model', 'select-persona', 'select-model', 'create-persona', 'edit-persona', 'update:auto-scene-image', 'upload', 'restore'])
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

const personaSwitcherList = computed(() => {
  const current = orderedPersonas.value.find((persona) => persona.uuid === props.selectedPersonaId)
  if (!current) return orderedPersonas.value
  return [current, ...orderedPersonas.value.filter((persona) => persona.uuid !== current.uuid)]
})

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
  min-width: 0;
  box-sizing: border-box;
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
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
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

.story-settings-persona-section {
  min-width: 0;
}

.story-settings-persona-list {
  display: grid;
  min-width: 0;
  gap: 0.75rem;
}

.story-settings-current-persona {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 1rem;
  border: 1px solid rgba(215, 190, 232, 0.22);
  border-radius: 1.25rem;
  background: #24192f;
}

.story-settings-current-persona-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.7rem;
}

.story-settings-current-avatar {
  display: grid;
  place-items: center;
  width: 4.4rem;
  height: 4.4rem;
  overflow: hidden;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.72);
  font-size: 1.5rem;
  font-weight: 700;

  img { width: 100%; height: 100%; object-fit: cover; }
}

.story-settings-current-copy { width: 100%; min-width: 0; max-width: 100%; }

.story-settings-current-name-row {
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: center;
  min-height: 2rem;
  padding: 0 2.25rem;

  strong {
    max-width: 100%;
    overflow: hidden;
    color: #f5edf9;
    font-size: 1.1rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.story-settings-edit-persona {
  position: absolute;
  inset-inline-end: 0;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: #b9a9c8;

  svg { width: 1.1rem; height: 1.1rem; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.8; }
  &:disabled { opacity: 0.55; }
}

.story-settings-current-bio {
  position: relative;
  margin-top: 0.55rem;
  color: #b9a9c8;
  font-size: 0.88rem;
  line-height: 1.65;
  text-align: left;
}

.story-settings-current-bio-text {
  display: -webkit-box;
  max-height: 4.6rem;
  overflow: hidden;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

.story-settings-current-bio.expanded .story-settings-current-bio-text {
  display: inline;
  max-height: none;
  overflow: visible;
  -webkit-line-clamp: unset;
  line-clamp: unset;
}

.story-settings-persona-expand {
  position: absolute;
  right: 0;
  bottom: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  min-height: 1.55em;
  margin: 0;
  padding: 0 0 0 1.2rem;
  border: 0;
  background: linear-gradient(90deg, rgba(36, 25, 47, 0), #24192f 24%);
  color: #a958ff;
  font: inherit;
  white-space: nowrap;
}

.story-settings-current-bio.expanded .story-settings-persona-expand {
  position: static;
  min-height: 0;
  margin-inline-start: 0.35rem;
  padding: 0;
  background: transparent;
  vertical-align: baseline;
}

.story-settings-persona-tags {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 0.8rem;

  span {
    padding: 0.35rem 0.7rem;
    border: 1px solid rgba(168, 100, 255, 0.35);
    border-radius: 999px;
    background: rgba(168, 100, 255, 0.18);
    color: #b9a9c8;
    font-size: 0.76rem;
  }
}

.story-settings-persona-divider {
  height: 1px;
  margin: 1rem 0 0;
  background: rgba(215, 190, 232, 0.22);
}

.story-settings-persona-switcher { margin-top: 0.8rem; }
.story-settings-switch-title {
  margin-bottom: 0.55rem;
  color: #b9a9c8;
  font-size: 0.78rem;
  letter-spacing: 0.08em;
}

.story-settings-persona-section .story-settings-persona-options {
  display: flex;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  max-height: none;
  overflow-x: auto;
  overflow-y: hidden;
  gap: 0.7rem;
  padding: 0 0 0.2rem;
  scrollbar-width: thin;
  touch-action: pan-x;
}

.story-settings-persona-section .story-settings-persona-card {
  flex: 0 0 4.5rem;
  display: grid;
  box-sizing: border-box;
  align-content: start;
  justify-items: center;
  gap: 0.35rem;
  width: 4.5rem;
  height: auto;
  min-height: 5.7rem;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #b9a9c8;

  &.is-selected { color: #f5edf9; background: transparent; }
  &:disabled { opacity: 0.55; cursor: default; }

  .story-settings-option-avatar,
  .story-settings-create-persona-plus {
    width: 3.15rem;
    height: 3.15rem;
    margin: 0;
    border: 2px solid transparent;
    border-radius: 50%;
    background: #21152a;
    font-size: 1.5rem;
  }

  &.is-selected .story-settings-option-avatar { border-color: #a958ff; }

  .story-settings-option-copy {
    display: block;
    width: 100%;
    text-align: center;
    strong { display: block; overflow: hidden; font-size: 0.76rem; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
  }

  &.story-settings-create-persona {
    margin-top: 0;
    border: 0;
    background: transparent;
    color: #b9a9c8;
    font-size: 0.76rem;
    font-weight: 400;

    .story-settings-create-persona-plus { border: 2px dashed #b9a9c8; color: #b9a9c8; }
  }
}

.story-settings-persona-empty .story-settings-create-persona {
  width: auto;
  margin-top: 0.7rem;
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
  min-width: 0;
  box-sizing: border-box;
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
  min-width: 0;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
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
