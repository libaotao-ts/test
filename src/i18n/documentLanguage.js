// 路由切换后同步文档方向，避免阿拉伯语页面沿用上一语言的布局方向。
export const getDocumentDirection = language =>
  language === 'ar' ? 'rtl' : 'ltr'
