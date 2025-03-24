import { throttle } from 'lodash-es'

export const trackScroll = (callback) => {
    const handler = throttle(() => {
        callback({
            x: window.scrollX,
            y: window.scrollY
        })
    }, 200)

    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
}