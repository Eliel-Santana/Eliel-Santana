import { useState } from 'react'
import './App.css'
import Agendamento from './components/Agendamento.jsx'

const NAV_LINKS = [
  { href: '#inicio', label: 'Início' },
  { href: '#sobre', label: 'Sobre Mim' },
  { href: '#aulas', label: 'Aulas' },
  { href: '#depoimentos', label: 'Depoimentos' },
  { href: '#agendamento', label: 'Agendar' },
]

const AULAS = [
  {
    icon: '🎵',
    title: 'Teoria Musical',
    desc: 'Harmonia, ritmo, solfejo e composição. A base que todo músico precisa para se desenvolver com segurança e musicalidade.',
    tag: 'Fundamental',
  },
  {
    icon: '🎸',
    title: 'Violão',
    desc: 'Do básico ao avançado — acordes, escalas, técnicas fingerstyle e repertório variado com metodologia personalizada.',
    tag: 'Todos os Níveis',
  },
  {
    icon: '🎻',
    title: 'Violino',
    desc: 'Postura, afinação, arco e repertório progressivo. Aprenda violino com paciência e técnica desde o primeiro dia.',
    tag: 'Iniciante ao Avançado',
  },
  {
    icon: '🎹',
    title: 'Teclado',
    desc: 'Leitura de partitura, harmonia aplicada e repertório variado — do clássico ao popular, no seu próprio ritmo.',
    tag: 'Todos os Níveis',
  },
]

const DEPOIMENTOS = [
  {
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. As aulas transformaram minha relação com a música. Depois de anos tentando aprender sozinho, finalmente evoluí de verdade.',
    name: 'Carlos M.',
    role: 'Aluno de Violão',
    initial: 'C',
  },
  {
    text: 'Nunca imaginei que conseguiria aprender piano adulto, mas a paciência e o método fazem toda diferença. Em seis meses já estou tocando minhas músicas favoritas.',
    name: 'Ana P.',
    role: 'Aluna de Piano',
    initial: 'A',
  },
  {
    text: 'Lorem ipsum dolor sit amet. As aulas online são incríveis, sem abrir mão da qualidade. O material enviado antes das aulas me ajuda muito a aproveitar melhor o tempo.',
    name: 'Rafael S.',
    role: 'Aluno Online',
    initial: 'R',
  },
]

function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        Eliel Andrade<span>.</span>
      </div>
      <ul className={`navbar-links${open ? ' open' : ''}`}>
        {NAV_LINKS.map(({ href, label }) => (
          <li key={href}>
            <a
              href={href}
              className={href === '#contato' ? 'navbar-cta' : ''}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
      <button
        className="hamburger"
        onClick={() => setOpen(o => !o)}
        aria-label="Abrir menu"
      >
        <span />
        <span />
        <span />
      </button>
    </nav>
  )
}

function Hero() {
  return (
    <section id="inicio" className="hero">
      <div className="hero-content">
        <span className="hero-badge">Professor de Música</span>
        <h1>
          Aprenda música com <span>Eliel Andrade</span>
        </h1>
        <p>
          Aulas individuais e personalizadas para todos os níveis e idades.
          Aprenda no seu ritmo com um método que realmente funciona.
        </p>
        <div className="hero-buttons">
          <a href="#agendamento" className="btn-primary">Agendar Aula Experimental</a>
          <a href="#aulas" className="btn-secondary">Ver Aulas</a>
        </div>
        <div className="hero-stats">
          <div className="stat-item">
            <strong>+200</strong>
            <span>Alunos formados</span>
          </div>
          <div className="stat-item">
            <strong>10+</strong>
            <span>Anos de experiência</span>
          </div>
          <div className="stat-item">
            <strong>4</strong>
            <span>Modalidades</span>
          </div>
        </div>
      </div>
      <div className="hero-image">
        <img src="/Eliel_graded.jpeg" alt="Eliel Andrade Santana" className="hero-photo" />
      </div>
    </section>
  )
}

function Sobre() {
  return (
    <section id="sobre" className="sobre">
      <div className="sobre-inner">
        <img src="/Eliel_graded.jpeg" alt="Eliel Andrade Santana" className="sobre-photo" />
        <div className="sobre-text">
          <span className="section-tag">Sobre Mim</span>
          <h2>
            Eliel Andrade Santana,<br />
            <em>paixão pelo ensino</em>
          </h2>
          <p>
            A música sempre esteve presente na minha vida. Cresci cercado de músicos
            e instrumentos, e foi observando as pessoas que admirava que surgiu o desejo
            de também tocar — de sentir de perto o que via acontecer diante dos meus olhos.
          </p>
          <p>
            Com o tempo, busquei aprender com dedicação e, ao longo dessa jornada,
            descobri algo além da música em si: a habilidade de transmitir o que aprendi.
            Vi nessa capacidade uma oportunidade de levar a música a mais pessoas e
            transformá-la em propósito — e deu certo.
          </p>
          <p>
            Hoje atuo como auxiliar de música em uma escola — trabalhando instrumentos
            e canto com os alunos — e ministro aulas particulares em um instituto. Cada
            pessoa que chega até mim traz consigo o mesmo brilho nos olhos que eu tinha:
            a vontade de aprender. É esse brilho que me faz querer ser o melhor professor possível.
          </p>
          <div className="sobre-chips">
            {['Teoria Musical', 'Violão', 'Violino', 'Teclado'].map(s => (
              <span key={s} className="chip">{s}</span>
            ))}
          </div>
          <a href="#agendamento" className="btn-primary">Agendar Aula Experimental</a>
        </div>
      </div>
    </section>
  )
}

function Aulas() {
  return (
    <section id="aulas" className="aulas">
      <div className="section-header">
        <span className="section-tag">O que Ensino</span>
        <h2>Modalidades de Aula</h2>
        <p>
          Escolha o instrumento ou a modalidade que mais combina com você.
          Aulas presenciais e online disponíveis.
        </p>
      </div>
      <div className="aulas-grid">
        {AULAS.map(({ icon, title, desc }) => (
          <div key={title} className="aula-card">
            <div className="aula-icon">{icon}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Depoimentos() {
  return (
    <section id="depoimentos" className="depoimentos">
      <div className="section-header">
        <span className="section-tag">Depoimentos</span>
        <h2>O que dizem meus alunos</h2>
        <p>Histórias reais de quem transformou sua relação com a música.</p>
      </div>
      <div className="depoimentos-grid">
        {DEPOIMENTOS.map(({ text, name, role, initial }) => (
          <div key={name} className="depoimento-card">
            <div className="depoimento-stars">★★★★★</div>
            <blockquote>"{text}"</blockquote>
            <div className="depoimento-author">
              <div className="author-avatar">{initial}</div>
              <div className="author-info">
                <strong>{name}</strong>
                <span>{role}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Contato() {
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', instrumento: '', mensagem: '' })

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.id]: e.target.value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const text = [
      `Olá, Eliel! Vim pelo site e gostaria de agendar uma aula. 😊`,
      ``,
      `*Nome:* ${form.nome}`,
      `*E-mail:* ${form.email}`,
      form.telefone ? `*Telefone:* ${form.telefone}` : null,
      form.instrumento ? `*Instrumento:* ${form.instrumento}` : null,
      form.mensagem ? `*Mensagem:* ${form.mensagem}` : null,
    ].filter(Boolean).join('\n')

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank')
  }

  return (
    <section id="contato" className="contato">
      <div className="section-header">
        <span className="section-tag">Contato</span>
        <h2>Vamos começar?</h2>
        <p>
          Preencha o formulário e você será redirecionado para o WhatsApp
          com a mensagem já pronta. Sem compromisso, só música.
        </p>
      </div>
      <div className="contato-inner">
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
                <option>Teoria Musical</option>
                <option>Violão</option>
                <option>Violino</option>
                <option>Teclado</option>
                <option>Outro</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="mensagem">Mensagem</label>
            <textarea
              id="mensagem"
              placeholder="Conte um pouco sobre seus objetivos e experiência musical..."
              value={form.mensagem}
              onChange={handleChange}
            />
          </div>
          <button type="submit" className="btn-primary">
            Enviar pelo WhatsApp
          </button>
        </form>
        <div className="contato-info">
          <div className="info-item">
            <span>📍</span>
            <span>Adustina-BA</span>
          </div>
          <div className="info-item">
            <span>📱</span>
            <span>(75) 99712-0535</span>
          </div>
          <div className="info-item">
            <span>📧</span>
            <span>professor@email.com</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <p>
        © 2026 · Eliel Andrade Santana — Professor de Música &nbsp;·&nbsp; Desenvolvido por Ismael Santana
        <a href="#inicio">Início</a>
        <a href="#sobre">Sobre</a>
        <a href="#contato">Contato</a>
      </p>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <Sobre />
      <Aulas />
      <Depoimentos />
      <Agendamento />
      <Footer />
    </>
  )
}
