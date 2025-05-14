// 图片懒加载
// export default  (app) => {
//     app.directive('lazyload', {
//       mounted (el, binding) { 
//         const observer = new IntersectionObserver(([{ isIntersecting }]) => {
//           if (isIntersecting) { 
//             observer.unobserve(el) 
//             el.onerror = () => { 
//                 el.src = require('@/assets/pic/img_default.png')
//             }  
//             el.src = binding.value 
//           }
//         }, {
//           threshold: 0.01 
//         })
//         observer.observe(el) 
//       },
//       updated(el, binding){
//         if (el.src !== binding.value){
//             el.src = binding.value
//         }
//       }
//     })
//   }

// export default (app) => {
//   app.directive('lazyload', {
//     mounted(el, binding) {
//       const observer = new IntersectionObserver((entries) => {
//         entries.forEach(entry => {
//           if (entry.isIntersecting) {
//             // 只有前一张加载完成才触发当前加载
//             const prevIndex = parseInt(el.dataset.index) - 1;
//             const prevImg = document.querySelector(`[data-index="${prevIndex}"]`);
//             if (!prevIndex || (prevImg && prevImg.complete)) {
//               el.src = binding.value;
//               observer.unobserve(el);
//             }
//           }
//         });
//       });
//       observer.observe(el);
//     },
//     updated(el, binding) {
//       if (el.src !== binding.value) {
//         el.src = binding.value
//       }
//     }
//   })
// }

export default (app) => {
  // 创建全局加载队列（WeakMap防止内存泄漏）
  const queueMap = new WeakMap();

  app.directive('lazyload', {
    mounted(el, binding) {
      // 初始化队列
      if (!queueMap.has(app)) {
        queueMap.set(app, {
          queue: [],
          loading: false,
          currentIndex: 0
        });
      }

      const context = queueMap.get(app);
      const observer = new IntersectionObserver(([{ isIntersecting }]) => {
        if (isIntersecting) {
          // 入队并触发加载
          context.queue.push({ el, binding });
          observer.unobserve(el);
          startLoading(context);
        }
      }, { threshold: 0.01 });

      observer.observe(el);
      el.dataset.index = context.queue.length; // 绑定唯一索引
    },
    updated(el, binding) {
      const context = queueMap.get(app);
      if (el.src !== binding.value) {
        // 更新队列中的图片地址
        const target = context.queue.find(item => item.el === el);
        if (target) target.binding.value = binding.value;
      }
    }
  });

  // 顺序加载控制器（核心逻辑）
  const startLoading = (context) => {
    if (context.loading || context.currentIndex >= context.queue.length) return;

    context.loading = true;
    const { el, binding } = context.queue[context.currentIndex];

    new Promise((resolve) => {
      el.onload = () => {
        el.style.opacity = 1; // 渐显动画
        resolve();
      };
      el.onerror = () => {
        el.src = 'default-error.png'; // 错误占位图[5](@ref)
        resolve(); // 错误时仍继续队列
      };
      el.style.opacity = 0; // 初始透明
      el.src = binding.value;
    }).finally(() => {
      context.currentIndex++;
      context.loading = false;
      startLoading(context); // 递归触发下一个
    });
  };
};


