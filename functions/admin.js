export async function onRequest(context) {
  const { request } = context
  const url = new URL(request.url)

  if (url.pathname === '/admin' || url.pathname === '/admin/') {
    // Serve admin.html diretamente (arquivo, não diretório) — sem redirects automáticos
    const assetUrl = new URL(request.url)
    assetUrl.pathname = '/admin.html'
    return context.env.ASSETS.fetch(assetUrl.toString())
  }

  return context.next()
}
