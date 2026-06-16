import { createToken, onRequestOptions } from '../../_lib/auth.js'

export { onRequestOptions }

export async function onRequestPost({ request, env }) {
  try {
    const { senha } = await request.json()

    if (senha !== env.ADMIN_PASSWORD) {
      return Response.json({ error: 'Senha incorreta' }, { status: 401 })
    }

    const token = await createToken(env.JWT_SECRET)
    return Response.json({ token }, {
      headers: { 'Access-Control-Allow-Origin': '*' },
    })
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}
