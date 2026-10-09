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

  if (characterStore.model) return characterStore.model

  try {
    const res = await getModel()
    if (!Array.isArray(res) || !res.length) return ''
    res.sort((a, b) => a.id - b.id)
    const clientId = res[0]?.client_id || ''
    if (clientId) characterStore.model = clientId
    return clientId
  } catch (err) {
    console.error('获取 model 列表失败:', err)
    return ''
  }
}
