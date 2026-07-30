import assert from 'node:assert/strict'
import test from 'node:test'
import {
  applyUploadedReference,
  removeReference,
  resolveSequentialSlot,
  runReferenceUpload
} from '../../src/views/frontend/pages/ai-creation/aiReferenceUploaderModels.mjs'

const validFile = (name = 'image.png') => ({
  name,
  type: 'image/png',
  size: 1024
})

test('invalid MIME and oversized files never reach upload on initial attempt or retry', async() => {
  let uploadCalls = 0
  const upload = async() => {
    uploadCalls += 1
    return { url: 'https://cdn.example.com/unexpected.webp' }
  }
  const invalidFiles = [
    { name: 'image.gif', type: 'image/gif', size: 1024 },
    { name: 'large.png', type: 'image/png', size: 5 * 1024 * 1024 + 1 }
  ]

  for (const file of invalidFiles) {
    const initial = await runReferenceUpload({ file, upload })
    const retry = await runReferenceUpload({ file, upload })
    assert.equal(initial.retryable, false)
    assert.equal(retry.retryable, false)
    assert.equal(initial.url, '')
    assert.equal(retry.url, '')
  }
  assert.equal(uploadCalls, 0)
})

test('two slots keep sequential identity through upload failure, retry, and removal', async() => {
  let secondAttempts = 0
  const first = await runReferenceUpload({
    file: validFile('first.png'),
    upload: async() => ({ url: 'https://cdn.example.com/first.webp' })
  })
  let values = applyUploadedReference([], 0, first.url, 2)
  assert.deepEqual(values, ['https://cdn.example.com/first.webp'])
  assert.equal(resolveSequentialSlot(values, 1, 2), 1)

  const secondUpload = async() => {
    secondAttempts += 1
    if (secondAttempts === 1) throw new Error('temporary failure')
    return { data: { url: 'https://cdn.example.com/second.webp' } }
  }
  const failed = await runReferenceUpload({
    file: validFile('second.png'),
    upload: secondUpload
  })
  assert.equal(failed.retryable, true)
  assert.deepEqual(values, ['https://cdn.example.com/first.webp'])

  const retried = await runReferenceUpload({
    file: validFile('second.png'),
    upload: secondUpload
  })
  values = applyUploadedReference(values, 1, retried.url, 2)
  assert.deepEqual(values, [
    'https://cdn.example.com/first.webp',
    'https://cdn.example.com/second.webp'
  ])

  values = removeReference(values, 0)
  assert.deepEqual(values, ['https://cdn.example.com/second.webp'])
  assert.equal(resolveSequentialSlot(values, 1, 2), 1)
  assert.equal(secondAttempts, 2)
})
