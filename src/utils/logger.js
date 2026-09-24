import { fireLogEvent } from "./firebase"
import { trackEvent } from "./api"

export const logEvent = (eventName, eventParams) => {
  trackEvent({
    [eventName]: eventParams
  }).catch(() => { // 上报失败，静默忽略（断网时本来就没法上报）
    })
  fireLogEvent(eventName, eventParams)
}
