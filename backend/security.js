// Keeps the ChipTwin backend reachable from this computer only.

// The backend listens on the loopback address only, so other machines on the network cannot reach it
export const HOST = '127.0.0.1'

const ALLOWED_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/
const ALLOWED_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/

// Web pages allowed to call the API: only pages served from localhost (the Vite dev server).
// Requests with no Origin header (curl, scripts, same-origin) are not cross-site browser calls.
export function isAllowedOrigin(origin) {
  if (!origin) return true
  return ALLOWED_ORIGIN.test(origin)
}

// A request must name this computer in its Host header. A page on another domain that has
// been pointed at 127.0.0.1 (DNS rebinding) sends its own domain here and is refused.
export function isAllowedHost(host) {
  if (!host) return false
  return ALLOWED_HOST.test(host)
}

export const corsOptions = {
  origin(origin, callback) {
    callback(null, isAllowedOrigin(origin))
  },
}

// Express middleware: refuse anything that is not clearly a local request
export function localOnlyGuard(req, res, next) {
  if (!isAllowedHost(req.headers.host)) {
    return res.status(403).json({ error: 'Requests must be addressed to localhost' })
  }
  if (!isAllowedOrigin(req.headers.origin)) {
    return res.status(403).json({ error: 'Requests from other websites are not allowed' })
  }
  next()
}