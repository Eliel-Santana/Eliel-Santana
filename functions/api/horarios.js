import { getAccessToken, readSheet } from '../_lib/google.js'
import { onRequestOptions } from '../_lib/auth.js'

export { onRequestOptions }

export async function onRequestGet({ env }) {
  try {
    const token = await getAccessToken(env)
    const rows = await readSheet(token, 'Horarios!A2:D')

    const hoje = new Date().toISOString().split('T')[0]
    const horarios = rows
      .filter(r => r[3] === 'TRUE' && r[1] >= hoje)
      .map(r => ({ id: r[0], data: r[1], horario: r[2] }))

    return Response.json(horarios, {
      headers: { 'Access-Control-Allow-Origin': '*' },
    })
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}
