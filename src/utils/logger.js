import { fireLogEvent } from "./firebase";
import { trackEvent } from "./api";

export const logEvent = (eventName, eventParams) => {
  trackEvent({
    [eventName]: eventParams
  });
  fireLogEvent(eventName, eventParams);
};