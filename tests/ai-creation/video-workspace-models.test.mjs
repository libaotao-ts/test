import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildAiVideoRequest,
  getVideoPosterUrl,
  normalizeAiVideoConfig,
  sortCompletedVideoTasks,
  validateAiVideoForm
} from '../../src/views/frontend/pages/ai-creation/aiVideoWorkspaceModels.mjs'

test('normalizes nested video config without retaining invalid template media', () => {
  // Mutation caught: accepting a blob URL or losing a nested config response leaves unsafe media in UI state.
  const payload = {
    data: {
      templates: [
        { id: 8, prompt: 'Walk through moonlight', cover: 'https://cdn.example.com/moon.webp', gender: 1 },
        { id: 9, prompt: 'Unsafe', cover: 'blob:https://app.example/local', gender: 0 }
      ],
      free_count: '2',
      remains_count: 1,
      gems: '6'
    }
  }

  assert.deepEqual(normalizeAiVideoConfig(payload), {
    templates: [{
      id: '8',
      prompt: 'Walk through moonlight',
      cover: 'https://cdn.example.com/moon.webp',
      gender: 1
    }],
    quota: { freeCount: 2, remainsCount: 1, gems: 6 }
  })
})

test('builds a video request with a string for one reference and an array for two', () => {
  // Mutation caught: always serializing image as an array breaks the one-reference API contract.
  const base = {
    userId: 'user-7',
    prompt: 'A cinematic walk',
    templateId: 'template-4',
    makeItHotter: true
  }
  assert.deepEqual(buildAiVideoRequest({
    ...base,
    referenceUrls: ['https://cdn.example.com/one.webp']
  }), {
    userId: 'user-7',
    character: '',
    type: 'oc_video',
    description: 'A cinematic walk',
    image: 'https://cdn.example.com/one.webp',
    promptInputType: 'video_custom',
    promptInputId: 'template-4',
    makeItHotter: true
  })
  assert.deepEqual(buildAiVideoRequest({
    ...base,
    referenceUrls: ['https://cdn.example.com/one.webp', 'https://cdn.example.com/two.webp']
  }).image, [
    'https://cdn.example.com/one.webp',
    'https://cdn.example.com/two.webp'
  ])
})

test('rejects missing video prerequisites and the fourth active video before submission', () => {
  // Mutation caught: bypassing local validation allows invalid, uploading, or over-limit requests to reach HTTP.
  const base = {
    referenceUrls: ['https://cdn.example.com/one.webp'],
    prompt: 'A cinematic walk',
    activeTaskCount: 0,
    submitting: false
  }
  assert.equal(validateAiVideoForm(base), '')
  assert.equal(validateAiVideoForm({ ...base, referenceUrls: [] }), 'referenceRequired')
  assert.equal(validateAiVideoForm({ ...base, prompt: ' ' }), 'promptRequired')
  assert.equal(validateAiVideoForm({ ...base, uploading: true }), 'uploading')
  assert.equal(validateAiVideoForm({ ...base, activeTaskCount: 3 }), 'processingVideoLimit')
  assert.equal(validateAiVideoForm({ ...base, submitting: true }), 'submitting')
})

test('uses server poster first and sorts completed videos newest first', () => {
  // Mutation caught: reference posters overriding server media or ascending completion order hides newest output.
  assert.equal(getVideoPosterUrl({ posterUrl: 'https://cdn.example.com/server.webp' }, [
    'https://cdn.example.com/reference.webp'
  ]), 'https://cdn.example.com/server.webp')
  assert.equal(getVideoPosterUrl({ posterUrl: '' }, [
    'https://cdn.example.com/reference.webp'
  ]), 'https://cdn.example.com/reference.webp')
  assert.equal(
    getVideoPosterUrl({ posterUrl: '' }, 'https://cdn.example.com/one-reference.webp'),
    'https://cdn.example.com/one-reference.webp'
  )
  assert.deepEqual(sortCompletedVideoTasks([
    { clientId: 'old', completedAt: 2 },
    { clientId: 'new', completedAt: 9 }
  ]).map(task => task.clientId), ['new', 'old'])
})
