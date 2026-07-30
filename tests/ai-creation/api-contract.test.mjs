import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const apiSource = await readFile(new URL('../../src/utils/api.js', import.meta.url), 'utf8')

const contracts = [
  ['getAiImageCreationConfig', '/v3/ai/userGeneratedImages'],
  ['getAiVideoCreationConfig', '/v3/ai/userGenVideos'],
  ['generateAiCreationText', '/v3/ai/aiGenerateText'],
  ['createAiGenerationTask', 'createRawImageTask'],
  ['getAiGenerationTaskStatus', 'getRawTaskStatus'],
  ['getAiCreationHistory', '/v3/ai/userGeneratedImagesHistory']
]

for (const [exportName, endpoint] of contracts) {
  test(`${exportName} keeps the approved API contract`, () => {
    assert.match(apiSource, new RegExp(`export const ${exportName}`))
    assert.match(apiSource, new RegExp(endpoint.replaceAll('/', '\\/')))
  })
}
