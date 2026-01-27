export function openUrl(url: string) {
  const a = document.createElement("a");
  a.target = "_blank";
  a.href = url;
  window.document.body.appendChild(a);
  a.click();
  window.document.body.removeChild(a);
}

export function getPageLoadMethod(): "reload" | "back_forward" | "navigate" | "unknown" {
  // 获取当前页面的导航类型
  const entries = performance.getEntriesByType("navigation");

  if (entries.length > 0) {
    return (entries[0] as any).type;
  }
}
