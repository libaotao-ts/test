// src/directives/lazyload.js
import defaultImg from '@/assets/pic/img_default.png' // Vite/webpack 方式引入默认图
import errorImg from '@/assets/pic/img_error.png' // Vite/webpack 方式引入失败图

// 图片 403 自动刷新：同一会话内最多自动刷新一次，防止无限循环
const IMG_403_REFRESH_KEY = '__img_403_refreshed__'
let refreshScheduled = false

export function tryRefreshOnImageError(src) {
  if (!src || refreshScheduled) return
  // 本次会话已经自动刷新过，不再处理
  if (sessionStorage.getItem(IMG_403_REFRESH_KEY)) return
  // 非外部 URL 不处理（本地资源不会 403）
  if (!src.startsWith('http')) return

  refreshScheduled = true
  sessionStorage.setItem(IMG_403_REFRESH_KEY, '1')
  window.location.reload()
}

export default (app) => {
  app.directive('lazyload', {
    mounted(el, binding) {
      el.dataset.src = binding.value || ''
      el.src = defaultImg
      el.__lazy_last_src = ''

      const loadImage = () => {
        const nextSrc = el.dataset.src || ''
        if (!nextSrc || nextSrc === el.__lazy_last_src) return
        el.onerror = () => {
          // 使用 manual-error 的页面会在 @error 中执行自己的图片降级链路。
          // 这里不能再抢先写入错误图，否则备用图加载前会短暂或永久显示错误图。
          if (!binding.modifiers?.['manual-error']) {
            el.src = errorImg
          }
          // 元素若自带 @error（例如侧边栏走接口换取新签名地址），
          // 用 .noreload 修饰符关掉这里的整页刷新，避免两个机制互相竞争：
          // 整页重载会把接口刚拿回的新地址丢掉。
          if (!binding.modifiers?.noreload) {
            tryRefreshOnImageError(nextSrc)
          }
        }
        el.src = nextSrc
        el.__lazy_last_src = nextSrc
        el.removeAttribute('data-src')
        if (el.__io) { el.__io.unobserve(el) }
        if (el.__lazy_transition_target && el.__lazy_on_transition_end) {
          el.__lazy_transition_target.removeEventListener('transitionend', el.__lazy_on_transition_end)
          el.__lazy_transition_target.removeEventListener('animationend', el.__lazy_on_transition_end)
          delete el.__lazy_transition_target
          delete el.__lazy_on_transition_end
        }
      }
      el.__lazy_load = loadImage

      // mounted 后立即检查是否在视口内
      const checkVisibility = () => {
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight + 120 &&
            rect.bottom > -120 &&
            rect.left < window.innerWidth &&
            rect.right > 0) {
          loadImage()
          return true
        }
        return false
      }

      // 使用 requestAnimationFrame 确保在渲染后检查
      requestAnimationFrame(() => {
        if (checkVisibility()) return // 如果已经可见就直接加载，不需要 observer

        // 否则才启用 IntersectionObserver
        // rootMargin 是「预加载缓冲」：元素进入视口前多远就开始加载。
        // 原来是 120px（大约半张卡片），网络稍慢就会滚到了还是占位图；
        // 改成上下各留一屏，等于提前一屏开始下载，滚到时基本已经就绪。
        const io = new IntersectionObserver((entries) => {
          const entry = entries[0]
          if (entry && entry.isIntersecting) {
            loadImage()
          }
        }, { threshold: 0.01, rootMargin: '100% 0px' })

        el.__io = io
        io.observe(el)
      })

      // 找最近的有 transition 的祖先（通常是被 transition 控制显示/隐藏的节点），如果找到就监听 transitionend
      let ancestor = el.parentElement
      while (ancestor) {
        const cs = window.getComputedStyle(ancestor)
        const tp = cs.transitionProperty || ''
        if (tp.includes('transform') || tp.includes('all')) break
        ancestor = ancestor.parentElement
      }
      if (ancestor) {
        const onTransitionEnd = (e) => {
          // 只对 transform/all 的 transition 反应（防止无关的 transition）
          if (!e.propertyName || e.propertyName === 'all' || e.propertyName.includes('transform')) {
            // 等一小会儿布局稳定
            setTimeout(() => {
              if (checkVisibility()) return
              try { el.__io && el.__io.observe(el) } catch (e) { }
            }, 30)
          }
        }
        ancestor.addEventListener('transitionend', onTransitionEnd)
        ancestor.addEventListener('animationend', onTransitionEnd)
        el.__lazy_transition_target = ancestor
        el.__lazy_on_transition_end = onTransitionEnd
      }
    },

    updated(el, binding) {
      // 值变了，更新 data-src 并尝试立即加载（如果可见）
      const nextSrc = binding.value || ''
      if (nextSrc && nextSrc !== el.__lazy_last_src) {
        el.dataset.src = nextSrc
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight && rect.bottom > 0 && rect.left < window.innerWidth && rect.right > 0) {
          el.__lazy_load && el.__lazy_load()
        } else {
          try { el.__io && el.__io.observe(el) } catch (e) { }
        }
      }
    },

    unmounted(el) {
      if (el.__io) { el.__io.disconnect(); delete el.__io }
      if (el.__lazy_transition_target && el.__lazy_on_transition_end) {
        el.__lazy_transition_target.removeEventListener('transitionend', el.__lazy_on_transition_end)
        el.__lazy_transition_target.removeEventListener('animationend', el.__lazy_on_transition_end)
      }
    }
  })
}


// 旧版
// 图片懒加载
// export default  (app) => {
//   app.directive('lazyload', {
//     mounted(el, binding) {
//       const observer = new IntersectionObserver(([{ isIntersecting }]) => {
//         if (isIntersecting) {
//           observer.unobserve(el)
//           el.onerror = () => {
//             el.src = require('@/assets/pic/img_default.png')
//           }
//           el.src = binding.value
//         }
//       }, {
//         threshold: 0.01,
//         rootMargin: '100px'
//       })
//       observer.observe(el)
//     },
//     updated(el, binding) {
//       if (el.src !== binding.value) {
//         el.src = binding.value
//       }
//     }
//   })
// }


