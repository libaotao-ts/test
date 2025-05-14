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
      const observer = new IntersectionObserver(([{ isIntersecting }]) => {
        if (isIntersecting) {
          observer.unobserve(el)
          el.onerror = () => {
            el.src = require('@/assets/pic/img_default.png')
          }
          el.src = binding.value
        }
      }, {
        threshold: 0.01
      })
      observer.observe(el)
    },
    updated(el, binding) {
      if (el.src !== binding.value) {
        el.src = binding.value
      }
    }
  })
}


