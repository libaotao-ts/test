/**
 * 创建页表单缓存（sessionStorage）。
 *
 * create-center 的路由是 keepAlive: false，离开时组件被销毁、所有表单 ref 归零，
 * 用户去 explore / chat 逛一圈再回来就得重新填。这里把表单按「用户 + 入口类型」
 * 缓存下来，回到页面时还原。
 *
 * 用 sessionStorage 而不是 localStorage：
 * - 只在当前标签页有效，关掉标签页自然清空，不会长期残留半成品数据；
 * - 与同类的 aiCreation 会话缓存（store/aiCreation/session.js）保持同一套存储习惯。
 */

const KEY_PREFIX = 'createCenterForm'

const getStorage = () => (typeof sessionStorage === 'undefined' ? null : sessionStorage)

const buildKey = (userId, action) => `${KEY_PREFIX}:${userId || 'guest'}:${action || 'create'}`

export const saveCreateCenterForm = (userId, action, form) => {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.setItem(buildKey(userId, action), JSON.stringify(form))
  } catch (error) {
    console.error('缓存创建表单失败:', error)
  }
}

export const readCreateCenterForm = (userId, action) => {
  const storage = getStorage()
  if (!storage) return null
  try {
    const raw = storage.getItem(buildKey(userId, action))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch (error) {
    console.error('读取创建表单缓存失败:', error)
    return null
  }
}

export const clearCreateCenterForm = (userId, action) => {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.removeItem(buildKey(userId, action))
  } catch (error) {
    console.error('清除创建表单缓存失败:', error)
  }
}
