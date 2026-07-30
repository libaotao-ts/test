import assert from 'node:assert/strict'
import test from 'node:test'
import {
  normalizeAiImageConfig,
  normalizeAiWriterText,
  normalizeUploadUrl,
  validateAiImageForm
} from '../../src/views/frontend/pages/ai-creation/aiImageWorkspaceModels.mjs'

test('normalizes the image config response without retaining backend object references', () => {
  const payload = {
    image_style: [
      { id: 7, name: 'Portrait', gender: 0 },
      { id: '8', name: 'Hero', gender: 'male' }
    ],
    image_resolution: [
      { quality: 'Standard', value: '768x1024' },
      '1024x1024'
    ],
    gender_prompt: { female: 'Warm portrait', male: 'Cinematic hero' },
    recommended_photos: [
      { id: 3, cover: 'https://cdn.example.com/portrait.webp', prompt: 'soft light' }
    ],
    free_count: 2,
    remains_count: 1,
    gems: 5
  }

  assert.deepEqual(normalizeAiImageConfig(payload), {
    styles: [
      { id: '7', name: 'Portrait', gender: 'female' },
      { id: '8', name: 'Hero', gender: 'male' }
    ],
    resolutions: [
      { label: 'Standard', value: '768x1024' },
      { label: '1024x1024', value: '1024x1024' }
    ],
    genderPrompts: {
      female: 'Warm portrait',
      male: 'Cinematic hero',
      other: ''
    },
    recommendedPhotos: [
      {
        id: '3',
        url: 'https://cdn.example.com/portrait.webp',
        prompt: 'soft light'
      }
    ],
    quota: { freeCount: 2, remainsCount: 1, gems: 5 }
  })
})

test('accepts direct and nested upload and AI writer response envelopes', () => {
  assert.equal(normalizeUploadUrl({ url: 'https://cdn.example.com/direct.webp' }), 'https://cdn.example.com/direct.webp')
  assert.equal(normalizeUploadUrl({ data: { url: 'https://cdn.example.com/nested.webp' } }), 'https://cdn.example.com/nested.webp')
  assert.equal(normalizeUploadUrl({ url: 'blob:https://example.com/local' }), '')
  assert.equal(normalizeAiWriterText({ text: 'Direct prompt' }), 'Direct prompt')
  assert.equal(normalizeAiWriterText({ data: { text: 'Nested prompt' } }), 'Nested prompt')
})

test('validates every generation prerequisite including gender-compatible style', () => {
  const base = {
    prompt: 'portrait',
    gender: 'female',
    styleId: '7',
    styles: [{ id: '7', name: 'Portrait', gender: 'female' }],
    resolution: '768x1024',
    activeTaskCount: 0
  }

  assert.equal(validateAiImageForm(base), '')
  assert.equal(validateAiImageForm({ ...base, prompt: '  ' }), 'promptRequired')
  assert.equal(validateAiImageForm({ ...base, gender: '' }), 'genderRequired')
  assert.equal(validateAiImageForm({ ...base, styleId: 'missing' }), 'styleRequired')
  assert.equal(validateAiImageForm({ ...base, resolution: '' }), 'resolutionRequired')
  assert.equal(validateAiImageForm({ ...base, activeTaskCount: 5 }), 'processingImageLimit')
})
