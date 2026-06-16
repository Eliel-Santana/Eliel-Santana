import { getAccessToken, readSheet, appendRow, updateCell } from '../_lib/google.js'
import { onRequestOptions } from '../_lib/auth.js'

export { onRequestOptions }

export async function onRequestPost({ request, env }) {
  try {
    const { nome, email, telefone, instrumento, data, horario } = await request.json()

    if (!nome || !email || !data || !horario) {
      return Response.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const token = await getAccessToken(env)

    const horarios = await readSheet(token, 'Horarios!A2:D')
    const idx = horarios.findIndex(r => r[1] === data && r[2] === horario && r[3] === 'TRUE')

    if (idx === -1) {
      return Response.json({ error: 'Horário não disponível' }, { status: 409 })
    }

    await updateCell(token, `Horarios!D${idx + 2}`, 'FALSE')

    const id = `AG${Date.now()}`
    await appendRow(token, 'Agendamentos!A:J', [
      id, nome, email, telefone || '', instrumento || '',
      data, horario, 'pendente', new Date().toISOString(), '',
    ])

    return Response.json({ success: true, id }, {
      headers: { 'Access-Control-Allow-Origin': '*' },
    })
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}
