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
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // 只有前一张加载完成才触发当前加载
            const prevIndex = parseInt(el.dataset.index) - 1;
            const prevImg = document.querySelector(`[data-index="${prevIndex}"]`);
            if (!prevIndex || (prevImg && prevImg.complete)) {
              el.src = binding.value;
              observer.unobserve(el);
            }
          }
        });
      });
      observer.observe(el);
    },
    updated(el, binding) {
      if (el.src !== binding.value) {
        el.src = binding.value
      }
    }
  })
}


