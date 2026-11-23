// 图生文接口的成功响应必须包含角色卡字段，不能把只有图片地址的上传结果当成成功。
// describe（性格描述）、age、background、dialogue 在表单中是可选项，
// 后端也可能返回空字符串（模型没生成这一段），因此不作为成功判定的必填字段。
export const isCompleteImageToTextResponse = (data) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false

  const hasText = (value) => typeof value === 'string' && value.trim().length > 0
  const hasTags = Array.isArray(data.tags)
    ? data.tags.some(tag => String(tag || '').trim())
    : hasText(data.tags)

  return hasText(data.url) &&
    hasText(data.name) &&
    hasText(data.gender) &&
    hasTags &&
    hasText(data.bio) &&
    hasText(data.greeting)
}
