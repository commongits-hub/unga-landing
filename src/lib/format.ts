/** "RoCK…pump" style address shortening. Plain module so both server and client code can use it. */
export function shortAddress(a: string, head = 4, tail = 4): string {
  return a.length <= head + tail + 1 ? a : `${a.slice(0, head)}…${a.slice(-tail)}`;
}
