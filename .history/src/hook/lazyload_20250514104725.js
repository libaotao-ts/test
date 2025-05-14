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

export default (app) => {
  app.directive('lazyload', {
    mounted(el, binding) {
      // 创建全局加载队列（利用 WeakMap 避免内存泄漏）[5,6](@ref)
      const queueMap = app.config.globalProperties.$lazyQueue || (
        app.config.globalProperties.$lazyQueue = new WeakMap()
      );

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
          // 将元素加入队列并触发加载[5](@ref)
          context.queue.push({ el, binding });
          observer.unobserve(el);
          startLoading(context);
        }
      }, { threshold: 0.01 });

      observer.observe(el);
    },
    updated(el, binding) {
      // 更新时重新加入队列[4](@ref)
      const context = app.config.globalProperties.$lazyQueue?.get(app);
      if (context && el.src !== binding.value) {
        context.queue.push({ el, binding });
        startLoading(context);
      }
    }
  });

  // 顺序加载控制器
  const startLoading = (context) => {
    if (context.loading || context.currentIndex >= context.queue.length) return;

    context.loading = true;
    const { el, binding } = context.queue[context.currentIndex];

    // 使用 Promise 控制顺序[5,7](@ref)
    new Promise((resolve) => {
      el.onload = resolve;
      el.onerror = () => {
        el.src = require('@/assets/pic/img_default.png');
        resolve(); // 错误时仍继续队列
      };
      el.src = binding.value;
    }).finally(() => {
      context.currentIndex++;
      context.loading = false;
      startLoading(context); // 递归执行下一个
    });
  };
};

