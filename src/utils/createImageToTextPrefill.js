// 创作中心「图生文」入口 → 创建角色表单的一次性回填数据。
//
// 流程：创作中心页选图 → 后端解析出角色字段 → 跳到创建角色表单并回填。
// 解析结果是个对象（可能较长），不适合放路由 query；用 sessionStorage 存一次，
// 表单页读取后立即删除，并限制有效期，避免隔了很久再进表单时被旧数据意外填充。

const STORAGE_KEY = 'create:image-to-text-prefill'
// 解析完到打开表单之间通常只有几秒；15 分钟足够容忍慢网/中途刷新
const MAX_AGE_MS = 15 * 60 * 1000

const getStorage = () => {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage
  } catch {
    return null
  }
}

/** 暂存图生文的解析结果，供创建角色表单回填 */
export const saveImageToTextPrefill = (data, userId = '') => {
  if (!data) return
  const storage = getStorage()
  if (!storage) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({
      userId: String(userId || ''),
      savedAt: Date.now(),
      data
    }))
  } catch {
    // 隐私模式 / 存储已满：回填失败不影响用户自己填写表单
  }
}

/**
 * 取出并删除图生文回填数据。
 * 返回 null 表示没有可用的数据（不存在/已过期/不是同一个用户）。
 */
export const takeImageToTextPrefill = (userId = '') => {
  const storage = getStorage()
  if (!storage) return null

  let raw = null
  try {
    raw = storage.getItem(STORAGE_KEY)
    if (raw) storage.removeItem(STORAGE_KEY)
  } catch {
    return null
  }
  if (!raw) return null

  try {
    const payload = JSON.parse(raw)
    if (!payload?.data) return null
    // 切号后不应把上一个账号解析出来的角色信息带进新表单
    if (payload.userId && userId && String(payload.userId) !== String(userId)) return null
    if (payload.savedAt && Date.now() - payload.savedAt > MAX_AGE_MS) return null
    return payload.data
  } catch {
    return null
  }
}
