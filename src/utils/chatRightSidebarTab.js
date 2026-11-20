// 聊天右侧栏的 tab 选择。
//
// 右侧栏在切换会话时会被重新挂载，组件内的 activeTab 每次都会回到初始值；
// 这里用一个模块级变量记住用户「手动点过」的 tab，刷新/重挂载时还能保留。
// 默认仍然是「聊天人设」；页面导航（路由变化）时清掉手动选择，回到默认。

export const DEFAULT_CHAT_SIDEBAR_TAB = 'persona'

let selectedTab = ''

export const getChatSidebarTab = () => selectedTab || DEFAULT_CHAT_SIDEBAR_TAB

export const setChatSidebarTab = (tab) => {
  selectedTab = String(tab || '')
}

export const resetChatSidebarTab = () => {
  selectedTab = ''
}
