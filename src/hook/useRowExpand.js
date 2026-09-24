import { nextTick, ref } from 'vue'

/**
 * 列表超过一行时：折叠成一行 + 显示「展开更多」，展开后可「收起」。
 *
 * 判定必须按「内容高度 > 第一行高度」，不能按条数：
 * 列数是按容器宽度算出来的（auto-fill、窄屏两列），同样 8 个卡片在窄屏是 4 行、
 * 宽屏可能就 1 行；反过来 6 个卡片在窄屏是 2 行，按条数判会漏掉，那两行就永远展开着。
 *
 * 用法：
 *   const { containerRef, showMoreBtn, isExpanded, refresh, expand, collapse, reset } = useRowExpand()
 *   模板里给容器加 ref="containerRef"，按钮分别绑 expand / collapse。
 *   列表或布局变化后调 refresh()（内部已 nextTick）。
 */
export const useRowExpand = () => {
  const containerRef = ref(null)
  const showMoreBtn = ref(false)
  const isExpanded = ref(false)

  const getRowHeight = (el) => (el.firstElementChild ? el.firstElementChild.offsetHeight : 0)

  // 量真实内容高度前必须先清掉上一次的折叠：max-height 会把 scrollHeight 压在限高上，
  // 量出来永远「只有一行」，按钮就再也弹不出来（原来按条数判就是因为踩了这个坑）。
  const measureContentHeight = (el) => {
    el.style.maxHeight = ''
    el.style.overflow = ''
    return el.scrollHeight
  }

  const applyCollapsed = (el, rowHeight) => {
    el.style.maxHeight = rowHeight + 'px'
    el.style.overflow = 'hidden'
  }

  // 重新判定：超出一行就折叠 + 显示展开按钮
  const refresh = () => {
    nextTick(() => {
      const el = containerRef.value
      if (!el) return
      const rowHeight = getRowHeight(el)
      if (!rowHeight) {
        showMoreBtn.value = false
        return
      }
      const contentHeight = measureContentHeight(el)
      // 10px 容差：行高一般取整，但缩放、行内小数高度会差一点点
      const overflows = contentHeight > rowHeight + 10
      if (overflows && !isExpanded.value) {
        showMoreBtn.value = true
        applyCollapsed(el, rowHeight)
      } else {
        showMoreBtn.value = false
      }
    })
  }

  // 展开：先动画到内容高度，再解除限制
  const expand = () => {
    const el = containerRef.value
    isExpanded.value = true
    showMoreBtn.value = false
    if (!el) return
    el.style.maxHeight = el.scrollHeight + 'px'
    el.style.overflow = ''
    setTimeout(() => {
      el.style.maxHeight = ''
    }, 400)
  }

  // 收起：先从当前高度动画到内容高度，下一帧再收成一行
  const collapse = () => {
    const el = containerRef.value
    isExpanded.value = false
    if (!el) return
    const rowHeight = getRowHeight(el)
    el.style.maxHeight = el.scrollHeight + 'px'
    el.style.overflow = 'hidden'
    requestAnimationFrame(() => {
      el.style.maxHeight = rowHeight + 'px'
    })
    showMoreBtn.value = true
  }

  // 列表换了（新增/删除/换页）或切页面时：回到「一行 + 展开按钮」的初始态
  const reset = () => {
    isExpanded.value = false
    showMoreBtn.value = false
  }

  return { containerRef, showMoreBtn, isExpanded, refresh, expand, collapse, reset }
}
