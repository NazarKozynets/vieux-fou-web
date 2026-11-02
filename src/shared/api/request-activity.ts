let pending = 0;
const listeners = new Set<() => void>();
function publish() {
  listeners.forEach((listener) => listener());
}

/** One shared counter for all store API requests, including response parsing. */
export const requestActivity = {
  getSnapshot: () => pending,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  begin() {
    pending += 1;
    publish();
    let finished = false;
    return () => {
      if (finished) return;
      finished = true;
      pending -= 1;
      publish();
    };
  },
};
