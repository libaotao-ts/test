import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

test('image workspace submits the approved media type and exposes result selection', async() => {
  const source = await read('../../src/views/frontend/pages/ai-creation/AiImageWorkspace.vue')
  assert.match(source, /type: 'oc_image'/)
  assert.match(source, /data-testid="generate-image"/)
  assert.match(source, /data-testid="use-generated-image"/)
  assert.match(source, /setSelectedGeneration/)
})

test('create center exposes the third AI card and draft lifecycle', async() => {
  const source = await read('../../src/views/frontend/pages/create/create-center.vue')
  assert.match(source, /data-testid="generate-with-ai"/)
  assert.match(source, /saveDraft/)
  assert.match(source, /takeReturnContext/)
  assert.match(source, /clearDraft/)
})

test('workspace preserves the Create Center flow and scrolls the exact new task card', async() => {
  const layout = await read('../../src/views/frontend/pages/ai-creation/AiCreationLayout.vue')
  const workspace = await read('../../src/views/frontend/pages/ai-creation/AiImageWorkspace.vue')
  const gallery = await read('../../src/views/frontend/pages/ai-creation/components/GenerationGallery.vue')

  assert.match(layout, /getCreateCenterFlowQuery/)
  assert.match(layout, /query: flowQuery/)
  assert.match(workspace, /ref="generationGallery"/)
  assert.match(workspace, /scrollToTask\(clientId\)/)
  assert.match(workspace, /aria-live="polite"/)
  assert.match(gallery, /data-client-id/)
  assert.match(gallery, /defineExpose\(\{ scrollToTask \}\)/)
})

test('workspace controls expose labels, selected state, focus, and 44px actions', async() => {
  const workspace = await read('../../src/views/frontend/pages/ai-creation/AiImageWorkspace.vue')
  const prompt = await read('../../src/views/frontend/pages/ai-creation/components/AiPromptEditor.vue')
  const uploader = await read('../../src/views/frontend/pages/ai-creation/components/AiReferenceUploader.vue')

  assert.match(workspace, /for="ai-image-prompt"/)
  assert.match(workspace, /input-id="ai-image-prompt"/)
  assert.match(workspace, /:aria-pressed="selectedTemplateId === template.id"/)
  assert.match(prompt, /:id="inputId"/)
  assert.match(prompt, /:focus-visible/)
  assert.match(prompt, /min-height: 44px/)
  assert.match(uploader, /tabindex="-1"/)
  assert.match(uploader, /:focus-visible/)
  assert.match(uploader, /min-height: 44px/)
})

test('configuration error Retry keeps a 44px touch target and visible focus', async() => {
  const workspace = await read('../../src/views/frontend/pages/ai-creation/AiImageWorkspace.vue')
  const start = workspace.indexOf('.config-message {')
  const end = workspace.indexOf('.form-section {', start)
  const configMessageStyles = workspace.slice(start, end)

  assert.notEqual(start, -1)
  assert.notEqual(end, -1)
  assert.match(configMessageStyles, /button \{[\s\S]*?min-height: 44px/)
  assert.match(configMessageStyles, /&:focus-visible/)
})

test('Create Center keeps two photo cards on the first 390px row', async() => {
  const source = await read('../../src/views/frontend/pages/create/create-center.vue')
  assert.match(
    source,
    /@media \(max-width: 767px\)[\s\S]*?\.create-select-item \{[\s\S]*?(?:width|flex-basis): calc\(50% - 12px\)/
  )
})

test('video workspace requires references and submits the approved media type', async() => {
  const source = await read('../../src/views/frontend/pages/ai-creation/AiVideoWorkspace.vue')
  assert.match(source, /type: 'oc_video'/)
  assert.match(source, /promptInputType: 'video_custom'/)
  assert.match(source, /:max="2"/)
  assert.match(source, /data-testid="generate-video"/)
})

test('video preview exposes selected state and video workspace text keeps AA contrast', async() => {
  const gallery = await read('../../src/views/frontend/pages/ai-creation/components/GenerationGallery.vue')
  const workspace = await read('../../src/views/frontend/pages/ai-creation/AiVideoWorkspace.vue')

  assert.match(
    gallery,
    /task\.mediaType === MEDIA_TYPE\.VIDEO[\s\S]*?:class="\{ 'is-selected': task\.clientId === selectedTaskId \}"[\s\S]*?:aria-pressed="task\.clientId === selectedTaskId"/
  )
  assert.match(gallery, /\.generation-actions button\.is-selected \{[^}]*background: #2d281e/)
  assert.match(workspace, /\.quota-list dt \{ color: #a7a7b0/)
  assert.match(workspace, /\.empty-results \{[^}]*color: #a7a7b0/)
})

test('history uses the approved server adapter and explicit page states', async() => {
  const source = await read('../../src/views/frontend/pages/ai-creation/AiCreationHistory.vue')
  assert.match(source, /getAiCreationHistory/)
  assert.match(source, /pageState/)
  assert.match(source, /data-testid="history-load-more"/)
  assert.match(source, /GenerationPreview/)
})

test('history maps controller load-more state into the visible button state', async() => {
  const source = await read('../../src/views/frontend/pages/ai-creation/AiCreationHistory.vue')
  const syncStart = source.indexOf('const applyHistoryState = state => {')
  const syncEnd = source.indexOf('const historyController =', syncStart)
  const sync = source.slice(syncStart, syncEnd)

  assert.notEqual(syncStart, -1)
  assert.notEqual(syncEnd, -1)
  assert.match(sync, /isLoadingMore\.value = state\.isLoadingMore/)
})

test('generation preview never falls back to a poster as video media', async() => {
  const source = await read('../../src/views/frontend/pages/ai-creation/components/GenerationPreview.vue')
  assert.match(source, /task\?\.mediaType === MEDIA_TYPE\.IMAGE \? props\.task\.posterUrl : ''/)
})

test('video handler passes uploader state to validation before creating a task', async() => {
  // Mutation caught: deleting the handler wiring re-enables Enter submission while a reference upload runs.
  const workspace = await read('../../src/views/frontend/pages/ai-creation/AiVideoWorkspace.vue')
  const handlerStart = workspace.indexOf('const generateVideo = async() => {')
  const handlerEnd = workspace.indexOf('isSubmitting.value = true', handlerStart)
  const handler = workspace.slice(handlerStart, handlerEnd)

  assert.notEqual(handlerStart, -1)
  assert.notEqual(handlerEnd, -1)
  assert.match(handler, /validateAiVideoForm\(\{[\s\S]*?uploading: isUploading\.value/)
})
