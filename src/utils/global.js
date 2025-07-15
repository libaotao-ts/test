// 将action字符串转成对象
export const parseActionParams = (url) => {
  if (!url || typeof url !== 'string') return {}
  const params = { action: '' }
  const actionMatch = url.match(/^aichat:\/\/([^/?#]+)/)
  if (actionMatch) {
    // params.action值为action时似乎表示什么也不做
    params.action = decodeURIComponent(actionMatch[1])
  }
  const regex = /[?&]([^&=]+)=([^&]*)/g
  let match
  while ((match = regex.exec(url)) !== null) {
    const key = decodeURIComponent(match[1].replace(/\+/g, ' '))
    const value = decodeURIComponent(match[2].replace(/\+/g, ' '))
    params[key] = value
  }
  return params
}

// 将 Base64 转换为 File 对象
export const base64ToFile = (base64Data, fileName = 'image') => {
  const [header, data] = base64Data.split(',')
  const mimeType = header.match(/:(.*?);/)[1]
  const byteString = atob(data)
  const byteArray = new Uint8Array(byteString.length)

  for (let i = 0; i < byteString.length; i++) {
    byteArray[i] = byteString.charCodeAt(i)
  }

  return new File([byteArray], `${fileName}.${mimeType.split('/')[1]}`, { type: mimeType })
}

