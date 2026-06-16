import { getAccessToken, readSheet, appendRow, updateCell } from '../../_lib/google.js'
import { verifyToken, getToken, onRequestOptions } from '../../_lib/auth.js'

export { onRequestOptions }

export async function onRequestGet({ request, env }) {
  if (!await verifyToken(getToken(request), env.JWT_SECRET)) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const token = await getAccessToken(env)
  const rows = await readSheet(token, 'Horarios!A2:E')

  return Response.json(
    rows.map((r, i) => ({
      id: r[0], data: r[1], horario: r[2],
      status: r[3] === 'TRUE' ? 'disponivel' : r[3] === 'CANCELADO' ? 'cancelado' : 'ocupado',
      observacao: r[4] || '',
      rowIndex: i + 2,
    })),
    { headers: { 'Access-Control-Allow-Origin': '*' } }
  )
}

export async function onRequestPost({ request, env }) {
  if (!await verifyToken(getToken(request), env.JWT_SECRET)) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { data, horario } = await request.json()
  const token = await getAccessToken(env)

  await appendRow(token, 'Horarios!A:D', [`H${Date.now()}`, data, horario, 'TRUE'])

  return Response.json({ success: true }, {
    headers: { 'Access-Control-Allow-Origin': '*' },
  })
}

export async function onRequestDelete({ request, env }) {
  if (!await verifyToken(getToken(request), env.JWT_SECRET)) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { rowIndex, observacao } = await request.json()
  const token = await getAccessToken(env)

  await updateCell(token, `Horarios!D${rowIndex}`, 'CANCELADO')
  if (observacao) await updateCell(token, `Horarios!E${rowIndex}`, observacao)

  return Response.json({ success: true }, {
    headers: { 'Access-Control-Allow-Origin': '*' },
  })
}
