import { getAccessToken, readSheet, appendRow, updateCell } from '../../_lib/google.js'
import { verifyToken, getToken, onRequestOptions } from '../../_lib/auth.js'

export { onRequestOptions }

export async function onRequestGet({ request, env }) {
  if (!await verifyToken(getToken(request), env.JWT_SECRET)) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const token = await getAccessToken(env)
  const rows = await readSheet(token, 'Agendamentos!A2:J')

  const agendamentos = rows.map(r => ({
    id: r[0], nome: r[1], email: r[2], telefone: r[3],
    instrumento: r[4], data: r[5], horario: r[6],
    status: r[7], createdAt: r[8], observacao: r[9] || '',
  }))

  return Response.json(agendamentos, {
    headers: { 'Access-Control-Allow-Origin': '*' },
  })
}

export async function onRequestPost({ request, env }) {
  if (!await verifyToken(getToken(request), env.JWT_SECRET)) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { rowIndex, data, horario, nome, email, telefone, instrumento, observacao } = await request.json()
  const token = await getAccessToken(env)

  // Marca o slot como ocupado
  await updateCell(token, `Horarios!D${rowIndex}`, 'FALSE')

  // Cria o agendamento já como aprovado
  const id = `AG${Date.now()}`
  const createdAt = new Date().toISOString()
  await appendRow(token, 'Agendamentos!A:J', [
    id, nome, email || '', telefone || '', instrumento || '',
    data, horario, 'aprovado', createdAt, observacao || '',
  ])

  return Response.json({ success: true, id }, {
    headers: { 'Access-Control-Allow-Origin': '*' },
  })
}

export async function onRequestPatch({ request, env }) {
  if (!await verifyToken(getToken(request), env.JWT_SECRET)) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { id, status, novaData, novoHorario, novoSlotRowIndex, observacao } = await request.json()
  const token = await getAccessToken(env)

  const rows = await readSheet(token, 'Agendamentos!A2:J')
  const idx = rows.findIndex(r => r[0] === id)

  if (idx === -1) {
    return Response.json({ error: 'Agendamento não encontrado' }, { status: 404 })
  }

  const row = idx + 2

  // Se mudou o slot: libera o antigo e ocupa o novo
  if (novoSlotRowIndex) {
    const antigaData = rows[idx][5]
    const antigoHorario = rows[idx][6]
    const horariosRows = await readSheet(token, 'Horarios!A2:D')
    const antigoIdx = horariosRows.findIndex(r => r[1] === antigaData && r[2] === antigoHorario && r[3] === 'FALSE')
    if (antigoIdx !== -1) {
      await updateCell(token, `Horarios!D${antigoIdx + 2}`, 'TRUE')
    }
    await updateCell(token, `Horarios!D${novoSlotRowIndex}`, 'FALSE')
  }

  // Ao cancelar: libera o slot ocupado de volta para disponível
  if (status === 'cancelado') {
    const antigaData = rows[idx][5]
    const antigoHorario = rows[idx][6]
    const horariosRows = await readSheet(token, 'Horarios!A2:D')
    const slotIdx = horariosRows.findIndex(r => r[1] === antigaData && r[2] === antigoHorario && r[3] === 'FALSE')
    if (slotIdx !== -1) {
      await updateCell(token, `Horarios!D${slotIdx + 2}`, 'TRUE')
    }
  }

  if (status) await updateCell(token, `Agendamentos!H${row}`, status)
  if (novaData) await updateCell(token, `Agendamentos!F${row}`, novaData)
  if (novoHorario) await updateCell(token, `Agendamentos!G${row}`, novoHorario)
  if (observacao !== undefined) await updateCell(token, `Agendamentos!J${row}`, observacao)

  return Response.json({ success: true }, {
    headers: { 'Access-Control-Allow-Origin': '*' },
  })
}
