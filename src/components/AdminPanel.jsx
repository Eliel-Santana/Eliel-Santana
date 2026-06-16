import { useState, useEffect } from 'react'
import './AdminPanel.css'

function formatarData(dataISO) {
  if (!dataISO) return ''
  const [ano, mes, dia] = dataISO.split('-')
  return `${dia}/${mes}/${ano}`
}

const STATUS_LABEL = {
  pendente:   { label: 'Pendente',   cls: 'status-pendente'   },
  aprovado:   { label: 'Aprovado',   cls: 'status-aprovado'   },
  recusado:   { label: 'Recusado',   cls: 'status-recusado'   },
  reagendado: { label: 'Reagendado', cls: 'status-reagendado' },
  cancelado:  { label: 'Cancelado',  cls: 'status-cancelado'  },
}

// ===== Login =====
function Login({ onLogin }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senha }),
      })
      const data = await res.json()
      if (!res.ok) { setErro('Senha incorreta.'); return }
      localStorage.setItem('admin_token', data.token)
      onLogin(data.token)
    } catch {
      setErro('Erro ao conectar.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login-box">
        <div className="admin-logo">🎵 Admin</div>
        <h2>Área do Professor</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              placeholder="••••••••"
              value={senha}
              onChange={e => setSenha(e.target.value)}
              required
              autoFocus
            />
          </div>
          {erro && <p className="admin-erro">{erro}</p>}
          <button type="submit" className="btn-admin-primary" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <a href="/" className="admin-voltar-link">← Voltar ao site</a>
      </div>
    </div>
  )
}

// ===== Modal: remarcar (selecionar novo slot) =====
function ModalRemarcar({ agendamento, token, onSalvar, onFechar }) {
  const [slots, setSlots] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [slotSelecionado, setSlotSelecionado] = useState(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    fetch('/api/admin/horarios', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setSlots(data.filter(h => h.status === 'disponivel'))
        setCarregando(false)
      })
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!slotSelecionado) return
    setSalvando(true)
    await onSalvar({
      novaData: slotSelecionado.data,
      novoHorario: slotSelecionado.horario,
      novoSlotRowIndex: slotSelecionado.rowIndex,
      status: 'reagendado',
    })
    setSalvando(false)
  }

  return (
    <div className="admin-modal-overlay" onClick={onFechar}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        <h3>Reagendar</h3>
        <p className="admin-modal-sub">
          Aluno: <strong>{agendamento.nome}</strong><br/>
          Atual: 📅 {formatarData(agendamento.data)} às {agendamento.horario}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label>Novo horário disponível</label>
            {carregando && <p className="admin-vazio">Carregando horários...</p>}
            {!carregando && slots.length === 0 && (
              <p className="admin-vazio">Nenhum horário disponível no momento.</p>
            )}
            {!carregando && slots.length > 0 && (
              <div className="editar-slots-lista">
                {slots.map(s => (
                  <div
                    key={s.rowIndex}
                    className={`editar-slot-item${slotSelecionado?.rowIndex === s.rowIndex ? ' selecionado' : ''}`}
                    onClick={() => setSlotSelecionado(s)}
                  >
                    <span className="editar-slot-data">{formatarData(s.data)}</span>
                    <span className="editar-slot-hora">{s.horario}</span>
                    {slotSelecionado?.rowIndex === s.rowIndex && <span className="editar-slot-check">✓</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="admin-modal-actions">
            <button type="button" className="btn-admin-ghost" onClick={onFechar}>Voltar</button>
            <button type="submit" className="btn-admin-primary" disabled={salvando || !slotSelecionado}>
              {salvando ? 'Salvando...' : '🔄 Confirmar Reagendamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ===== Modal: cancelar com observação =====
function ModalCancelar({ agendamento, onConfirmar, onFechar }) {
  const [obs, setObs] = useState(agendamento.observacao || '')
  const [salvando, setSalvando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSalvando(true)
    await onConfirmar(obs)
    setSalvando(false)
  }

  return (
    <div className="admin-modal-overlay" onClick={onFechar}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        <h3>Cancelar agendamento</h3>
        <p className="admin-modal-sub">
          Aluno: <strong>{agendamento.nome}</strong><br/>
          📅 {formatarData(agendamento.data)} às {agendamento.horario}
        </p>
        <p className="admin-modal-aviso">O horário voltará a ficar disponível.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Motivo / Observação</label>
            <textarea
              className="obs-textarea"
              rows={3}
              placeholder="Ex: aluno solicitou cancelamento, conflito de horário..."
              value={obs}
              onChange={e => setObs(e.target.value)}
              autoFocus
            />
          </div>
          <div className="admin-modal-actions">
            <button type="button" className="btn-admin-ghost" onClick={onFechar}>Voltar</button>
            <button type="submit" className="btn-cancelar" disabled={salvando}>
              {salvando ? 'Cancelando...' : '🚫 Confirmar Cancelamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ===== Modal: cancelar horário =====
function ModalCancelarHorario({ horario, onConfirmar, onFechar }) {
  const [obs, setObs] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSalvando(true)
    await onConfirmar(obs)
    setSalvando(false)
  }

  return (
    <div className="admin-modal-overlay" onClick={onFechar}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        <h3>Cancelar horário</h3>
        <p className="admin-modal-sub">
          📅 {formatarData(horario.data)} às {horario.horario}
        </p>
        <p className="admin-modal-aviso">Este horário ficará marcado como cancelado.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Motivo / Observação</label>
            <textarea
              className="obs-textarea"
              rows={3}
              placeholder="Ex: feriado, viagem, compromisso..."
              value={obs}
              onChange={e => setObs(e.target.value)}
              autoFocus
            />
          </div>
          <div className="admin-modal-actions">
            <button type="button" className="btn-admin-ghost" onClick={onFechar}>Voltar</button>
            <button type="submit" className="btn-cancelar" disabled={salvando}>
              {salvando ? 'Cancelando...' : '🚫 Confirmar Cancelamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ===== Modal: novo agendamento pelo admin =====
function ModalNovoAgendamento({ token, onSalvar, onFechar }) {
  const [slots, setSlots] = useState([])
  const [slotIdx, setSlotIdx] = useState('')
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', instrumento: '', observacao: '' })
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    fetch('/api/admin/horarios', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setSlots(data.filter(h => h.status === 'disponivel')) })
  }, [])

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.id]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!slotIdx) return
    const slot = slots.find(s => String(s.rowIndex) === slotIdx)
    if (!slot) return
    setSalvando(true)
    const res = await fetch('/api/admin/agendamentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ rowIndex: slot.rowIndex, data: slot.data, horario: slot.horario, ...form }),
    })
    setSalvando(false)
    if (res.ok) onSalvar()
    else alert('Erro ao criar agendamento.')
  }

  return (
    <div className="admin-modal-overlay" onClick={onFechar}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        <h3>Novo Agendamento</h3>
        <p className="admin-modal-sub">Criado pelo admin — status já marcado como <strong>Aprovado</strong></p>
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label>Horário disponível</label>
            <select value={slotIdx} onChange={e => setSlotIdx(e.target.value)} required>
              <option value="">Selecione um horário...</option>
              {slots.map(s => (
                <option key={s.rowIndex} value={String(s.rowIndex)}>
                  {formatarData(s.data)} às {s.horario}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nome">Nome do aluno</label>
              <input id="nome" type="text" placeholder="Nome completo" value={form.nome} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="telefone">Telefone</label>
              <input id="telefone" type="tel" placeholder="(00) 00000-0000" value={form.telefone} onChange={handleChange} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">E-mail</label>
              <input id="email" type="email" placeholder="opcional" value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="instrumento">Instrumento</label>
              <select id="instrumento" value={form.instrumento} onChange={handleChange}>
                <option value="">Selecione...</option>
                <option>Teoria Musical</option>
                <option>Violão</option>
                <option>Violino</option>
                <option>Teclado</option>
                <option>Outro</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="observacao">Observação</label>
            <textarea id="observacao" className="obs-textarea" rows={2} placeholder="Ex: agendado via WhatsApp" value={form.observacao} onChange={handleChange} />
          </div>
          <div className="admin-modal-actions">
            <button type="button" className="btn-admin-ghost" onClick={onFechar}>Cancelar</button>
            <button type="submit" className="btn-admin-primary" disabled={salvando || !slotIdx}>
              {salvando ? 'Salvando...' : '✅ Criar Agendamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ===== Aba: Agendamentos =====
function Agendamentos({ token }) {
  const [lista, setLista] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [filtro, setFiltro] = useState('pendente')
  const [modalNovo, setModalNovo] = useState(false)
  const [modalRemarcar, setModalRemarcar] = useState(null)
  const [modalCancelar, setModalCancelar] = useState(null)
  const [obsAberto, setObsAberto] = useState(null)
  const [obsTexto, setObsTexto] = useState('')
  const [salvandoObs, setSalvandoObs] = useState(false)

  async function carregar() {
    setCarregando(true)
    const res = await fetch('/api/admin/agendamentos', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (Array.isArray(data)) setLista(data)
    setCarregando(false)
  }

  useEffect(() => { carregar() }, [])

  async function atualizar(id, campos) {
    const res = await fetch('/api/admin/agendamentos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, ...campos }),
    })
    if (res.ok) await carregar()
    else alert('Erro ao atualizar.')
  }

  function abrirObs(a) {
    setObsAberto(a.id)
    setObsTexto(a.observacao || '')
  }

  function fecharObs() {
    setObsAberto(null)
    setObsTexto('')
  }

  async function salvarObs(id) {
    setSalvandoObs(true)
    await atualizar(id, { observacao: obsTexto })
    setSalvandoObs(false)
    fecharObs()
  }

  async function confirmarCancelamento(obs) {
    await atualizar(modalCancelar.id, { status: 'cancelado', observacao: obs })
    setModalCancelar(null)
  }

  const filtrados = lista.filter(a => filtro === 'todos' || a.status === filtro)

  return (
    <div className="admin-aba">
      <div className="admin-filtros-topo">
        <div className="admin-filtros">
          {['pendente', 'aprovado', 'reagendado', 'cancelado', 'recusado', 'todos'].map(f => (
            <button
              key={f}
              className={`admin-filtro-btn${filtro === f ? ' ativo' : ''}`}
              onClick={() => setFiltro(f)}
            >
              {STATUS_LABEL[f]?.label || 'Todos'}
              {f !== 'todos' && (
                <span className="admin-badge">{lista.filter(a => a.status === f).length}</span>
              )}
            </button>
          ))}
        </div>
        <button className="btn-novo-agendamento" onClick={() => setModalNovo(true)}>
          + Novo Agendamento
        </button>
      </div>

      {carregando && <p className="admin-loading">Carregando...</p>}

      {!carregando && filtrados.length === 0 && (
        <p className="admin-vazio">Nenhum agendamento {filtro !== 'todos' ? `com status "${STATUS_LABEL[filtro]?.label}"` : ''}.</p>
      )}

      <div className="admin-cards">
        {filtrados.map(a => (
          <div key={a.id} className="admin-card">
            <div className="admin-card-header">
              <strong className="admin-card-nome">{a.nome}</strong>
              <span className={`admin-status ${STATUS_LABEL[a.status]?.cls}`}>
                {STATUS_LABEL[a.status]?.label || a.status}
              </span>
            </div>

            <div className="admin-card-body">
              <span>📧 {a.email}</span>
              {a.telefone && <span>📱 {a.telefone}</span>}
              {a.instrumento && <span>🎵 {a.instrumento}</span>}
            </div>

            {a.observacao && obsAberto !== a.id && (
              <div className="admin-card-obs-display">
                <span className="obs-label">Observação</span>
                <p>{a.observacao}</p>
              </div>
            )}

            <div className="admin-card-data-row">
              <span className="admin-card-data-label">📅 {formatarData(a.data)} às {a.horario}</span>
            </div>

            {obsAberto === a.id ? (
              <div className="admin-obs-editor">
                <textarea
                  className="obs-textarea"
                  placeholder="Digite uma observação sobre este agendamento..."
                  value={obsTexto}
                  onChange={e => setObsTexto(e.target.value)}
                  rows={3}
                  autoFocus
                />
                <div className="obs-editor-actions">
                  <button className="btn-admin-ghost" onClick={fecharObs}>Cancelar</button>
                  <button className="btn-admin-primary" onClick={() => salvarObs(a.id)} disabled={salvandoObs}>
                    {salvandoObs ? 'Salvando...' : '💾 Salvar'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="admin-card-actions">
                {a.status === 'pendente' && (
                  <>
                    <button className="btn-aprovar" onClick={() => atualizar(a.id, { status: 'aprovado' })}>✅ Aprovar</button>
                    <button className="btn-recusar" onClick={() => atualizar(a.id, { status: 'recusado' })}>❌ Recusar</button>
                  </>
                )}
                {(a.status === 'aprovado' || a.status === 'reagendado' || a.status === 'pendente') && (
                  <button className="btn-remarcar" onClick={() => setModalRemarcar(a)}>🔄 Remarcar</button>
                )}
                {(a.status === 'aprovado' || a.status === 'reagendado' || a.status === 'pendente') && (
                  <button className="btn-cancelar" onClick={() => setModalCancelar(a)}>🚫 Cancelar</button>
                )}
                <button className="btn-obs" onClick={() => abrirObs(a)}>
                  💬 {a.observacao ? 'Editar obs.' : 'Observação'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {modalNovo && (
        <ModalNovoAgendamento
          token={token}
          onSalvar={() => { setModalNovo(false); carregar() }}
          onFechar={() => setModalNovo(false)}
        />
      )}

      {modalRemarcar && (
        <ModalRemarcar
          agendamento={modalRemarcar}
          token={token}
          onSalvar={async campos => { await atualizar(modalRemarcar.id, campos); setModalRemarcar(null) }}
          onFechar={() => setModalRemarcar(null)}
        />
      )}

      {modalCancelar && (
        <ModalCancelar
          agendamento={modalCancelar}
          onConfirmar={confirmarCancelamento}
          onFechar={() => setModalCancelar(null)}
        />
      )}
    </div>
  )
}

const DIAS_LABEL = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']

function gerarDatas(diasSemana, semanas) {
  const datas = []
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  for (let d = 0; d < semanas * 7; d++) {
    const dia = new Date(hoje)
    dia.setDate(hoje.getDate() + d)
    if (diasSemana.includes(dia.getDay())) {
      const iso = `${dia.getFullYear()}-${String(dia.getMonth()+1).padStart(2,'0')}-${String(dia.getDate()).padStart(2,'0')}`
      datas.push(iso)
    }
  }
  return datas
}

// ===== Aba: Horários =====
function Horarios({ token }) {
  const [lista, setLista] = useState([])
  const [novaData, setNovaData] = useState('')
  const [novoHorario, setNovoHorario] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [modalCancelarSlot, setModalCancelarSlot] = useState(null)

  const [diasSemana, setDiasSemana] = useState([1, 2, 3, 4, 5])
  const [horariosLote, setHorariosLote] = useState(['09:00', '10:00', '11:00'])
  const [semanas, setSemanas] = useState(4)
  const [gerando, setGerando] = useState(false)
  const [progresso, setProgresso] = useState('')

  async function carregar() {
    const res = await fetch('/api/admin/horarios', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (Array.isArray(data)) setLista(data)
  }

  useEffect(() => { carregar() }, [])

  async function adicionar(e) {
    e.preventDefault()
    setSalvando(true)
    const res = await fetch('/api/admin/horarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ data: novaData, horario: novoHorario }),
    })
    if (res.ok) { setNovaData(''); setNovoHorario(''); await carregar() }
    else alert('Erro ao adicionar horário.')
    setSalvando(false)
  }

  async function confirmarCancelamentoSlot(obs) {
    const res = await fetch('/api/admin/horarios', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ rowIndex: modalCancelarSlot.rowIndex, observacao: obs }),
    })
    if (res.ok) { setModalCancelarSlot(null); await carregar() }
    else alert('Erro ao cancelar.')
  }

  function toggleDia(d) {
    setDiasSemana(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort())
  }

  function addHorarioLote() {
    setHorariosLote(prev => [...prev, '14:00'])
  }

  function updateHorarioLote(i, val) {
    setHorariosLote(prev => prev.map((h, idx) => idx === i ? val : h))
  }

  function removeHorarioLote(i) {
    setHorariosLote(prev => prev.filter((_, idx) => idx !== i))
  }

  async function gerarLote(e) {
    e.preventDefault()
    if (diasSemana.length === 0 || horariosLote.length === 0) return
    const datas = gerarDatas(diasSemana, semanas)
    const combinacoes = datas.flatMap(data => horariosLote.map(horario => ({ data, horario })))
    const existentes = new Set(lista.map(h => `${h.data}|${h.horario}`))
    const novas = combinacoes.filter(c => !existentes.has(`${c.data}|${c.horario}`))

    if (novas.length === 0) { setProgresso('Todos os horários já existem.'); return }

    setGerando(true)
    setProgresso(`Criando ${novas.length} horários...`)
    let criados = 0
    for (const { data, horario } of novas) {
      await fetch('/api/admin/horarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ data, horario }),
      })
      criados++
      setProgresso(`Criando... ${criados}/${novas.length}`)
    }
    await carregar()
    setProgresso(`✅ ${criados} horários criados!`)
    setGerando(false)
    setTimeout(() => setProgresso(''), 4000)
  }

  const disponiveis = lista.filter(h => h.status === 'disponivel')
  const ocupados = lista.filter(h => h.status === 'ocupado')
  const cancelados = lista.filter(h => h.status === 'cancelado')

  return (
    <div className="admin-aba">
      <div className="horarios-topo">
        <form className="admin-add-horario" onSubmit={adicionar}>
          <h3>Adicionar horário avulso</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Data</label>
              <input type="date" value={novaData} onChange={e => setNovaData(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Horário</label>
              <input type="time" value={novoHorario} onChange={e => setNovoHorario(e.target.value)} required />
            </div>
          </div>
          <button type="submit" className="btn-admin-primary" disabled={salvando}>
            {salvando ? 'Salvando...' : '+ Adicionar'}
          </button>
        </form>

        <form className="admin-lote" onSubmit={gerarLote}>
          <h3>Gerar horários em lote</h3>
          <div className="form-group">
            <label>Dias da semana</label>
            <div className="dias-toggle">
              {DIAS_LABEL.map((d, i) => (
                <button
                  key={i}
                  type="button"
                  className={`dia-btn${diasSemana.includes(i) ? ' ativo' : ''}`}
                  onClick={() => toggleDia(i)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Horários disponíveis</label>
            <div className="lote-horarios-lista">
              {horariosLote.map((h, i) => (
                <div key={i} className="lote-horario-row">
                  <input type="time" value={h} onChange={e => updateHorarioLote(i, e.target.value)} />
                  <button type="button" className="btn-remover" onClick={() => removeHorarioLote(i)}>✕</button>
                </div>
              ))}
              <button type="button" className="btn-add-horario-lote" onClick={addHorarioLote}>+ horário</button>
            </div>
          </div>
          <div className="form-group">
            <label>Gerar para as próximas</label>
            <div className="lote-semanas-row">
              <input type="number" min="1" max="52" value={semanas} onChange={e => setSemanas(Number(e.target.value))} />
              <span>semanas</span>
            </div>
          </div>
          {progresso && <p className="lote-progresso">{progresso}</p>}
          <button type="submit" className="btn-admin-primary" disabled={gerando}>
            {gerando ? progresso : '⚡ Gerar horários'}
          </button>
        </form>
      </div>

      <div className="admin-horarios-listas">
        <div>
          <h4 className="admin-horarios-titulo">✅ Disponíveis ({disponiveis.length})</h4>
          {disponiveis.length === 0 && <p className="admin-vazio">Nenhum horário disponível.</p>}
          {disponiveis.map(h => (
            <div key={h.id} className="admin-horario-item disponivel">
              <span>📅 {formatarData(h.data)} às {h.horario}</span>
              <button className="btn-remover" onClick={() => setModalCancelarSlot(h)}>✕ Cancelar</button>
            </div>
          ))}
        </div>
        <div>
          <h4 className="admin-horarios-titulo">🔒 Ocupados ({ocupados.length})</h4>
          {ocupados.length === 0 && <p className="admin-vazio">Nenhum horário ocupado.</p>}
          {ocupados.map(h => (
            <div key={h.id} className="admin-horario-item ocupado">
              <span>📅 {formatarData(h.data)} às {h.horario}</span>
            </div>
          ))}
        </div>
        <div>
          <h4 className="admin-horarios-titulo">❌ Cancelados ({cancelados.length})</h4>
          {cancelados.length === 0 && <p className="admin-vazio">Nenhum horário cancelado.</p>}
          {cancelados.map(h => (
            <div key={h.id} className="admin-horario-item cancelado">
              <span>📅 {formatarData(h.data)} às {h.horario}</span>
              {h.observacao && <span className="horario-cancelado-obs">{h.observacao}</span>}
            </div>
          ))}
        </div>
      </div>

      {modalCancelarSlot && (
        <ModalCancelarHorario
          horario={modalCancelarSlot}
          onConfirmar={confirmarCancelamentoSlot}
          onFechar={() => setModalCancelarSlot(null)}
        />
      )}
    </div>
  )
}

// ===== Aba: Calendário =====
const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const DIAS_SEMANA = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']

function Calendario({ token }) {
  const hoje = new Date()
  const hojeStr = `${hoje.getFullYear()}-${String(hoje.getMonth()+1).padStart(2,'0')}-${String(hoje.getDate()).padStart(2,'0')}`
  const [mes, setMes] = useState(hoje.getMonth())
  const [ano, setAno] = useState(hoje.getFullYear())
  const [horarios, setHorarios] = useState([])
  const [agendamentos, setAgendamentos] = useState([])
  const [diaSelecionado, setDiaSelecionado] = useState(null)
  const [slotAberto, setSlotAberto] = useState(null)

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch('/api/admin/horarios', { headers }).then(r => r.json()),
      fetch('/api/admin/agendamentos', { headers }).then(r => r.json()),
    ]).then(([h, a]) => {
      if (Array.isArray(h)) setHorarios(h)
      if (Array.isArray(a)) setAgendamentos(a)
    })
  }, [])

  function navegar(delta) {
    let nm = mes + delta
    let na = ano
    if (nm < 0) { nm = 11; na-- }
    if (nm > 11) { nm = 0; na++ }
    setMes(nm)
    setAno(na)
    setDiaSelecionado(null)
    setSlotAberto(null)
  }

  const primeiroDia = new Date(ano, mes, 1).getDay()
  const diasNoMes = new Date(ano, mes + 1, 0).getDate()

  function dataStr(dia) {
    return `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
  }

  function horariosNoDia(dia) {
    return horarios.filter(h => h.data === dataStr(dia))
  }

  function agendamentoDe(h) {
    return agendamentos.find(a => a.data === h.data && a.horario === h.horario)
  }

  function toggleSlot(h) {
    if (h.status !== 'ocupado') return
    setSlotAberto(prev => prev?.id === h.id ? null : h)
  }

  const diasSelecionados = diaSelecionado ? horariosNoDia(diaSelecionado) : []
  const agSelecionado = slotAberto ? agendamentoDe(slotAberto) : null

  const celulas = []
  for (let i = 0; i < primeiroDia; i++) celulas.push(null)
  for (let d = 1; d <= diasNoMes; d++) celulas.push(d)

  return (
    <div className="admin-aba">
      <div className="cal-wrapper">
        <div>
          <div className="cal-header">
            <button className="cal-nav" onClick={() => navegar(-1)}>‹</button>
            <h3 className="cal-titulo">{MESES[mes]} {ano}</h3>
            <button className="cal-nav" onClick={() => navegar(1)}>›</button>
          </div>

          <div className="cal-grid">
            {DIAS_SEMANA.map(d => (
              <div key={d} className="cal-dia-semana">{d}</div>
            ))}
            {celulas.map((dia, i) => {
              if (!dia) return <div key={`v${i}`} className="cal-celula vazia" />
              const slots = horariosNoDia(dia)
              const temOcupado = slots.some(h => h.status === 'ocupado')
              const temDisponivel = slots.some(h => h.status === 'disponivel')
              const selecionado = diaSelecionado === dia
              const ehHoje = dataStr(dia) === hojeStr
              return (
                <div
                  key={dia}
                  className={`cal-celula${selecionado ? ' selecionada' : ''}${temOcupado ? ' tem-ocupado' : ''}${temDisponivel ? ' tem-disponivel' : ''}${ehHoje ? ' hoje' : ''}`}
                  onClick={() => { setDiaSelecionado(selecionado ? null : dia); setSlotAberto(null) }}
                >
                  <span className="cal-num">{dia}</span>
                  {slots.length > 0 && (
                    <div className="cal-dots">
                      {temDisponivel && <span className="cal-dot disponivel" />}
                      {temOcupado && <span className="cal-dot ocupado" />}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="cal-sidebar">
          <div className="cal-detalhe">
            <h4>
              {diaSelecionado
                ? `📅 ${formatarData(dataStr(diaSelecionado))}`
                : '📅 Selecione um dia'}
            </h4>
            {!diaSelecionado && (
              <p className="cal-detalhe-vazio">Clique em um dia para ver os horários</p>
            )}
            {diaSelecionado && diasSelecionados.length === 0 && (
              <p className="cal-detalhe-vazio">Sem horários neste dia</p>
            )}
            {diaSelecionado && diasSelecionados.length > 0 && (
              <div className="cal-detalhe-lista">
                {diasSelecionados.map(h => (
                  <div key={h.id}>
                    <div
                      className={`cal-detalhe-item ${h.status}${slotAberto?.id === h.id ? ' aberto' : ''}${h.status === 'ocupado' ? ' clicavel' : ''}`}
                      onClick={() => toggleSlot(h)}
                    >
                      <span className="cal-hora">{h.horario}</span>
                      <span className={`admin-status status-${h.status === 'disponivel' ? 'aprovado' : h.status === 'ocupado' ? 'pendente' : 'recusado'}`}>
                        {h.status === 'disponivel' ? 'Disponível' : h.status === 'ocupado' ? 'Ocupado ›' : 'Cancelado'}
                      </span>
                    </div>

                    {slotAberto?.id === h.id && agSelecionado && (
                      <div className="cal-booking-info">
                        <div className="cal-booking-row">
                          <span className="cal-booking-label">Aluno</span>
                          <span className="cal-booking-val">{agSelecionado.nome}</span>
                        </div>
                        <div className="cal-booking-row">
                          <span className="cal-booking-label">Instrumento</span>
                          <span className="cal-booking-val">{agSelecionado.instrumento || '—'}</span>
                        </div>
                        <div className="cal-booking-row">
                          <span className="cal-booking-label">Telefone</span>
                          <span className="cal-booking-val">{agSelecionado.telefone || '—'}</span>
                        </div>
                        <div className="cal-booking-row">
                          <span className="cal-booking-label">E-mail</span>
                          <span className="cal-booking-val">{agSelecionado.email}</span>
                        </div>
                        <div className="cal-booking-row">
                          <span className="cal-booking-label">Status</span>
                          <span className={`admin-status ${STATUS_LABEL[agSelecionado.status]?.cls || 'status-pendente'}`}>
                            {STATUS_LABEL[agSelecionado.status]?.label || agSelecionado.status}
                          </span>
                        </div>
                        {agSelecionado.observacao && (
                          <div className="cal-booking-obs">
                            <span className="cal-booking-label">Observação</span>
                            <p>{agSelecionado.observacao}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {slotAberto?.id === h.id && !agSelecionado && (
                      <div className="cal-booking-info">
                        <p className="cal-detalhe-vazio">Agendamento não encontrado</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cal-legenda">
            <span className="cal-legenda-titulo">Legenda</span>
            <span><span className="cal-dot disponivel" /> Horário disponível</span>
            <span><span className="cal-dot ocupado" /> Horário ocupado — clique para ver detalhes</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ===== Admin Panel principal =====
export default function AdminPanel() {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || null)
  const [aba, setAba] = useState('calendario')

  function sair() {
    localStorage.removeItem('admin_token')
    setToken(null)
  }

  if (!token) return <Login onLogin={setToken} />

  const NAV = [
    { id: 'calendario',   icon: '📆', label: 'Calendário'   },
    { id: 'horarios',     icon: '🕐', label: 'Horários'     },
    { id: 'agendamentos', icon: '📋', label: 'Agendamentos' },
  ]

  return (
    <div className="admin-panel">
      <div className="admin-topbar">
        <div className="admin-topbar-logo">🎵 Eliel Andrade — Admin</div>
        <div className="admin-topbar-actions">
          <a href="/" className="admin-voltar-link">← Ver site</a>
          <button className="btn-admin-ghost" onClick={sair}>Sair</button>
        </div>
      </div>

      <div className="admin-body">
        <aside className="admin-sidebar">
          <nav className="admin-nav">
            {NAV.map(({ id, icon, label }) => (
              <button
                key={id}
                className={`admin-nav-btn${aba === id ? ' ativa' : ''}`}
                onClick={() => setAba(id)}
              >
                <span className="admin-nav-icon">{icon}</span>
                <span className="admin-nav-label">{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="admin-content">
          {aba === 'calendario'   && <Calendario   token={token} />}
          {aba === 'horarios'     && <Horarios     token={token} />}
          {aba === 'agendamentos' && <Agendamentos token={token} />}
        </main>
      </div>
    </div>
  )
}
