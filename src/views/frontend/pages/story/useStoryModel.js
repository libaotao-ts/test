import { getModel } from '@/utils/api'
import { useCharacterInfo } from '@/store/info/index.ts'

/**
 * 故事模式请求里带的 model。
 *
 * 与聊天页保持一致（chat-content.vue:2193-2208）：拿 /v3/ai/models 的列表按 id 升序，
 * store 里已经有选择就沿用，否则取第一个并写回 store —— 这样故事页和聊天页用的是同一个。
 */
export const resolveStoryModel = async() => {
  const characterStore = useCharacterInfo()

  // 「套用到所有角色」开着时，新会话直接用全局模型（和聊天页 addChat 一致）
  if (characterStore.allCharactersModelId) return characterStore.allCharactersModelId
  if (characterStore.model) return characterStore.model

  try {
    const res = await getModel()
    const catalog = Array.isArray(res) ? { models: res } : res
    if (!Array.isArray(catalog?.models) || !catalog.models.length) return ''
    const models = [...catalog.models].sort((a, b) => Number(a.id) - Number(b.id))
    const clientId = models[0]?.client_id || ''
    if (clientId) {
      characterStore.model = clientId
      characterStore.setModelCatalog?.({ ...catalog, models })
    }
    return clientId
  } catch (err) {
    console.error('获取 model 列表失败:', err)
    return ''
  }
}
