import { useState, useEffect } from 'react'
import './Agendamento.css'

const WHATSAPP_NUMBER = '5575997120535'
const INSTRUMENTOS = ['Teoria Musical', 'Violão', 'Violino', 'Teclado', 'Outro']

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split('-')
  return `${dia}/${mes}/${ano}`
}

function agruparPorData(horarios) {
  return horarios.reduce((acc, h) => {
    if (!acc[h.data]) acc[h.data] = []
    acc[h.data].push(h)
    return acc
  }, {})
}

export default function Agendamento() {
  const [horarios, setHorarios] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  const [dataSelecionada, setDataSelecionada] = useState(null)
  const [horarioSelecionado, setHorarioSelecionado] = useState(null)
  const [etapa, setEtapa] = useState(1) // 1: escolher horário, 2: preencher dados

  const [form, setForm] = useState({ nome: '', email: '', telefone: '', instrumento: '' })
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    fetch('/api/horarios')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setHorarios(data)
        else setErro('Não foi possível carregar os horários.')
      })
      .catch(() => setErro('Erro ao conectar com o servidor.'))
      .finally(() => setCarregando(false))
  }, [])

  const porData = agruparPorData(horarios)
  const datas = Object.keys(porData).sort()

  function selecionarData(data) {
    setDataSelecionada(data)
    setHorarioSelecionado(null)
  }

  function avancar() {
    if (!dataSelecionada || !horarioSelecionado) return
    setEtapa(2)
    window.scrollTo({ top: document.getElementById('agendamento').offsetTop - 80, behavior: 'smooth' })
  }

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.id]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setEnviando(true)
    try {
      const res = await fetch('/api/agendamento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, data: dataSelecionada, horario: horarioSelecionado }),
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'Erro ao enviar solicitação.')
        return
      }

      const msg = [
        `Olá, Eliel! Vim pelo site e gostaria de agendar uma aula. 😊`,
        ``,
        `*Nome:* ${form.nome}`,
        `*E-mail:* ${form.email}`,
        form.telefone ? `*Telefone:* ${form.telefone}` : null,
        form.instrumento ? `*Instrumento:* ${form.instrumento}` : null,
        `*Data solicitada:* ${formatarData(dataSelecionada)} às ${horarioSelecionado}`,
      ].filter(Boolean).join('\n')

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank')

      setEtapa(3)
    } catch {
      alert('Erro ao enviar. Tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  function reiniciar() {
    setEtapa(1)
    setDataSelecionada(null)
    setHorarioSelecionado(null)
    setForm({ nome: '', email: '', telefone: '', instrumento: '' })
  }

  return (
    <section id="agendamento" className="agendamento">
      <div className="section-header">
        <span className="section-tag">Agendar</span>
        <h2>Vamos começar?</h2>
        <p>Escolha um horário disponível. Após o envio, o WhatsApp abrirá para confirmar com o Eliel.</p>
      </div>

      <div className="agendamento-inner">

        {/* ETAPA 3 — Sucesso */}
        {etapa === 3 && (
          <div className="ag-sucesso">
            <div className="ag-sucesso-icon">✅</div>
            <h3>Solicitação enviada!</h3>
            <p>O WhatsApp foi aberto com sua mensagem. Aguarde a confirmação do Eliel.</p>
            <button className="btn-primary" onClick={reiniciar}>Fazer outro agendamento</button>
          </div>
        )}

        {/* ETAPA 1 — Escolher horário */}
        {etapa === 1 && (
          <>
            {carregando && <p className="ag-info">Carregando horários disponíveis...</p>}
            {erro && <p className="ag-info ag-erro">{erro}</p>}
            {!carregando && !erro && datas.length === 0 && (
              <p className="ag-info">Nenhum horário disponível no momento. Entre em contato pelo WhatsApp.</p>
            )}

            {!carregando && datas.length > 0 && (
              <>
                <div className="ag-datas">
                  {datas.map(d => (
                    <button
                      key={d}
                      className={`ag-data-btn${dataSelecionada === d ? ' ativa' : ''}`}
                      onClick={() => selecionarData(d)}
                    >
                      <span className="ag-data-dia">{formatarData(d).slice(0, 5)}</span>
                      <span className="ag-data-ano">{d.slice(0, 4)}</span>
                    </button>
                  ))}
                </div>

                {dataSelecionada && (
                  <div className="ag-horarios">
                    <p className="ag-horarios-label">Horários em {formatarData(dataSelecionada)}:</p>
                    <div className="ag-horarios-grid">
                      {porData[dataSelecionada].map(h => (
                        <button
                          key={h.id}
                          className={`ag-horario-btn${horarioSelecionado === h.horario ? ' ativo' : ''}`}
                          onClick={() => setHorarioSelecionado(h.horario)}
                        >
                          {h.horario}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  className="btn-primary ag-avancar"
                  disabled={!dataSelecionada || !horarioSelecionado}
                  onClick={avancar}
                >
                  Continuar →
                </button>
              </>
            )}
          </>
        )}

        {/* ETAPA 2 — Preencher dados */}
        {etapa === 2 && (
          <>
            <div className="ag-resumo">
              📅 <strong>{formatarData(dataSelecionada)}</strong> às <strong>{horarioSelecionado}</strong>
              <button className="ag-voltar" onClick={() => setEtapa(1)}>← Mudar horário</button>
            </div>

            <form className="contato-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="nome">Nome</label>
                  <input id="nome" type="text" placeholder="Seu nome completo" value={form.nome} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label htmlFor="email">E-mail</label>
                  <input id="email" type="email" placeholder="seu@email.com" value={form.email} onChange={handleChange} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="telefone">Telefone</label>
                  <input id="telefone" type="tel" placeholder="(00) 00000-0000" value={form.telefone} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="instrumento">Instrumento</label>
                  <select id="instrumento" value={form.instrumento} onChange={handleChange}>
                    <option value="">Selecione...</option>
                    {INSTRUMENTOS.map(i => <option key={i}>{i}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={enviando}>
                {enviando ? 'Enviando...' : '📲 Confirmar pelo WhatsApp'}
              </button>
            </form>
          </>
        )}

        <div className="ag-whats-simples">
          <div className="ag-whats-divider">
            <span>ou</span>
          </div>
          <div className="ag-whats-box">
            <p>Prefere falar direto? Mande uma mensagem pelo WhatsApp.</p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Olá, Eliel! Vi seu site e gostaria de saber mais sobre as aulas. 😊')}`}
              target="_blank"
              rel="noreferrer"
              className="btn-whats"
            >
              💬 Fale Comigo no WhatsApp
            </a>
          </div>
          <div className="contato-info">
            <div className="info-item"><span>📍</span><span>Adustina-BA</span></div>
            <div className="info-item"><span>📱</span><span>(75) 99712-0535</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}
