export function validateOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  const referer = req.headers.get('referer')
  const allowedOrigin = process.env.NEXTAUTH_URL

  if (!allowedOrigin) return false
  if (!origin && !referer) return false
  if (origin && !origin.startsWith(allowedOrigin)) return false
  if (referer && !referer.startsWith(allowedOrigin)) return false
  return true
}
