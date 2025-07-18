export function openUrl(url: string) {
  const a = document.createElement('a')
  a.target = '_blank'
  a.href = url
  window.document.body.appendChild(a)
  a.click()
  window.document.body.removeChild(a)
}
