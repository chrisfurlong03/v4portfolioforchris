// `npm run dev` can be reached by other computers on the same network, and any
// website open in the browser can send requests to localhost. This can change
// the live site, so only the editor page on this computer may use it.
export function isAllowed(req) {
  const { host = "", origin } = req.headers;
  const address = req.socket.remoteAddress || "";
  return (
    process.env.NODE_ENV === "development" &&
    /^(::1|(::ffff:)?127\.\d+\.\d+\.\d+)$/.test(address) &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) &&
    (req.method === "GET" || origin === `http://${host}`)
  );
}
