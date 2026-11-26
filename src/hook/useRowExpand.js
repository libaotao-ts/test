import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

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
export const useRowExpand = ({ collapsedRows = 1, expandedRows = null, animate = true, horizontal = false, expandAll = false } = {}) => {
  const containerRef = ref(null)
  const showMoreBtn = ref(false)
  const isExpanded = ref(false)

  const getRowHeight = (el) => (el.firstElementChild ? el.firstElementChild.getBoundingClientRect().height : 0)
  const getRowGap = (el) => {
    const styles = window.getComputedStyle(el)
    return parseFloat(styles.rowGap || styles.gap || '0') || 0
  }
  const getVerticalSpace = (el) => {
    const styles = window.getComputedStyle(el)
    return (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0)
  }
  const getRowsHeight = (el, rowHeight, rows) => (
    rowHeight * rows
    + getRowGap(el) * Math.max(rows - 1, 0)
    + getVerticalSpace(el)
  )
  const getRenderedRowCount = (el) => {
    const tops = Array.from(el.children)
      .filter((child) => !child.classList.contains('loading-img') && !child.classList.contains('bottom-loading'))
      .map((child) => child.offsetTop)
      .sort((a, b) => a - b)
    let rows = 0
    let lastTop = null
    tops.forEach((top) => {
      if (lastTop === null || top - lastTop > 2) {
        rows += 1
        lastTop = top
      }
    })
    return rows
  }
  let resizeObserver = null
  let refreshQueued = false
  let collapseFrame = null
  const cancelCollapseFrame = () => {
    if (collapseFrame !== null) {
      cancelAnimationFrame(collapseFrame)
      collapseFrame = null
    }
  }
  const isHorizontalMode = () => (
    typeof horizontal === 'object' && horizontal !== null
      ? Boolean(horizontal.value)
      : Boolean(horizontal)
  )
  // 展开时是否彻底放开高度（手机端用：交给页面滚动，避免内部滚动条和半张卡截断）
  const isExpandAll = () => (
    typeof expandAll === 'object' && expandAll !== null
      ? Boolean(expandAll.value)
      : Boolean(expandAll)
  )

  const queueRefresh = () => {
    if (refreshQueued) return
    refreshQueued = true
    requestAnimationFrame(() => {
      refreshQueued = false
      refresh()
    })
  }

  const measureContentHeight = (el) => {
    el.style.height = ''
    el.style.maxHeight = ''
    el.style.overflow = ''
    el.style.overflowY = ''
    return el.scrollHeight
  }

  const applyHeight = (el, height, overflowY = 'hidden', shouldAnimate = animate) => {
    cancelCollapseFrame()
    // max-height 保留 Grid 的自然行高，避免固定 height 让比例卡片的行高计算失效。
    el.style.height = ''
    el.style.transition = shouldAnimate ? '' : 'none'
    el.style.maxHeight = height + 'px'
    el.style.overflow = overflowY === 'auto' ? 'hidden' : overflowY
    el.style.overflowY = overflowY
  }

  const refresh = () => {
    cancelCollapseFrame()
    nextTick(() => {
      const el = containerRef.value
      if (!el) return
      if (isHorizontalMode()) {
        isExpanded.value = false
        showMoreBtn.value = false
        el.style.height = ''
        el.style.maxHeight = ''
        el.style.overflow = ''
        el.style.overflowY = ''
        return
      }
      const contentHeight = measureContentHeight(el)
      const rowHeight = getRowHeight(el)
      if (!rowHeight) {
        el.style.height = ''
        el.style.maxHeight = ''
        el.style.overflow = ''
        el.style.overflowY = ''
        isExpanded.value = false
        showMoreBtn.value = false
        return
      }

      const collapsedHeight = getRowsHeight(el, rowHeight, collapsedRows)
      const renderedRows = getRenderedRowCount(el)
      // 行数是是否显示按钮的唯一依据：刚好达到折叠行数时不应因为
      // gap、padding 或加载占位元素带来的几像素高度误差误判为超出。
      const overflows = renderedRows > collapsedRows
      if (!overflows) {
        showMoreBtn.value = false
        isExpanded.value = false
        return
      }


      if (isExpanded.value) {
        // 手机端展开全部：清掉内联高度和滚动限制，让页面自然滚动，
        // 避免内部滚动条在 iOS 上不可见、同时把最后一行卡片截成半张。
        if (!expandedRows || isExpandAll()) {
          el.style.height = ''
          el.style.maxHeight = ''
          el.style.overflow = ''
          el.style.overflowY = ''
          showMoreBtn.value = false
          return
        }
        const expandedHeight = getRowsHeight(el, rowHeight, expandedRows)
        applyHeight(el, expandedHeight, contentHeight > expandedHeight + 10 ? 'auto' : 'hidden')
        showMoreBtn.value = false
        return
      }

      showMoreBtn.value = true
      applyHeight(el, collapsedHeight)
    })
  }

  // 展开：普通列表解除高度限制；指定 expandedRows 的列表固定在该行数并允许滚动。
  const expand = () => {
    cancelCollapseFrame()
    const el = containerRef.value
    isExpanded.value = true
    showMoreBtn.value = false
    if (!el || isHorizontalMode()) return

    const rowHeight = getRowHeight(el)
    const contentHeight = el.scrollHeight
    if (expandedRows && rowHeight && !isExpandAll()) {
      const expandedHeight = getRowsHeight(el, rowHeight, expandedRows)
      applyHeight(el, expandedHeight, contentHeight > expandedHeight + 10 ? 'auto' : 'hidden')
      return
    }

    el.style.height = ''
    el.style.maxHeight = contentHeight + 'px'
    el.style.overflow = ''
    el.style.overflowY = ''
    setTimeout(() => {
      if (isExpanded.value) el.style.maxHeight = ''
    }, 400)
  }

  // 收起：回到一行，并恢复「展示更多」按钮。
  const collapse = () => {
    cancelCollapseFrame()
    const el = containerRef.value
    isExpanded.value = false
    if (!el || isHorizontalMode()) return

    const rowHeight = getRowHeight(el)
    if (!rowHeight) {
      el.style.height = ''
      el.style.maxHeight = ''
      el.style.overflow = ''
      el.style.overflowY = ''
      showMoreBtn.value = false
      return
    }
    const collapsedHeight = getRowsHeight(el, rowHeight, collapsedRows)
    // 展开状态可能已经滚动到列表中间，收起时必须回到第一行。
    el.scrollTop = 0
    el.style.maxHeight = el.clientHeight + 'px'
    el.style.overflow = 'hidden'
    el.style.overflowY = 'hidden'
    collapseFrame = requestAnimationFrame(() => {
      collapseFrame = null
      if (!isExpanded.value) el.style.maxHeight = collapsedHeight + 'px'
    })
    showMoreBtn.value = true
  }

  // 列表换了（新增/删除/换页）或切页面时：回到「一行 + 展开按钮」的初始态
  const reset = () => {
    cancelCollapseFrame()
    isExpanded.value = false
    showMoreBtn.value = false
  }

  onMounted(() => {
    window.addEventListener('resize', queueRefresh)
    resizeObserver = new ResizeObserver(queueRefresh)
    if (containerRef.value) resizeObserver.observe(containerRef.value)
  })

  onBeforeUnmount(() => {
    cancelCollapseFrame()
    window.removeEventListener('resize', queueRefresh)
    resizeObserver?.disconnect()
    resizeObserver = null
  })

  return { containerRef, showMoreBtn, isExpanded, refresh, expand, collapse, reset }
}
