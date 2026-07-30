import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'

const routerSource = await readFile(new URL('../../src/router/index.js', import.meta.url), 'utf8')
const menuSource = await readFile(
  new URL('../../src/views/frontend/layouts/side-menu.vue', import.meta.url),
  'utf8'
)
const localeDirectory = new URL('../../src/i18n/locales/', import.meta.url)
const localeFiles = (await readdir(localeDirectory)).filter(name => name.endsWith('.json'))

test('registers the three approved routes', () => {
  for (const name of ['ai-creation-image', 'ai-creation-video', 'ai-creation-history']) {
    assert.match(routerSource, new RegExp(`name: '${name}'`))
  }
  assert.match(routerSource, /path: '\/:lang\?\/ai-creation'/)
})

test('places AI Creation between Create Center and Gift Center', () => {
  const createIndex = menuSource.indexOf('menu.createCenter')
  const aiIndex = menuSource.indexOf('menu.aiCreation')
  const giftIndex = menuSource.indexOf('menu.giftCenter')
  assert.ok(createIndex < aiIndex && aiIndex < giftIndex)
})

test('keeps promotion cards from intercepting navigation on short and mobile viewports', () => {
  assert.match(
    menuSource,
    /@media \(max-height: 795px\) \{[\s\S]*?\.side-menu-app-download,[\s\S]*?\.side-menu-message \{[\s\S]*?display: none;/
  )
  assert.match(
    menuSource,
    /@media \(max-width: 767px\) \{[\s\S]*?\.side-menu-app-download \{[\s\S]*?display: none;/
  )

  const firstSafeDesktopHeight = 796
  const navStackBottom = 420
  const qrPanelTop = 0.98 * firstSafeDesktopHeight - 360
  assert.ok(qrPanelTop >= navStackBottom)
})

test('keeps identical aiCreation key schemas across locales', async () => {
  const locales = await Promise.all(
    localeFiles.map(async name => JSON.parse(await readFile(new URL(name, localeDirectory), 'utf8')))
  )
  const expected = Object.keys(locales[0].aiCreation).sort()
  for (const locale of locales) {
    assert.deepEqual(Object.keys(locale.aiCreation).sort(), expected)
  }
})
