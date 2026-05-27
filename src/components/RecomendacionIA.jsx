import React, { useState, useEffect, useRef } from 'react'
import { Sparkles, Send, Dumbbell, Flame, Heart, Zap, Trash2, User, HelpCircle } from 'lucide-react'

export default function RecomendacionIA({ setNotification }) {
  const [objetivoSeleccionado, setObjetivoSeleccionado] = useState('')
  const [objetivoPersonalizado, setObjetivoPersonalizado] = useState('')
  const [conversaciones, setConversaciones] = useState([])
  const [cargando, setCargando] = useState(false)
  const chatEndRef = useRef(null)

  const objetivosPredefinidos = [
    {
      id: 'hipertrofia',
      titulo: 'Ganar Masa',
      query: 'Ganar masa muscular e hipertrofia',
      icon: Dumbbell,
      color: 'var(--accent-cyan)'
    },
    {
      id: 'definicion',
      titulo: 'Perder Grasa',
      query: 'Perder grasa corporal y tonificación muscular',
      icon: Flame,
      color: 'var(--accent-rose)'
    },
    {
      id: 'resistencia',
      titulo: 'Resistencia',
      query: 'Mejorar resistencia cardiovascular y estamina',
      icon: Zap,
      color: 'var(--accent-indigo)'
    },
    {
      id: 'bienestar',
      titulo: 'Bienestar / Yoga',
      query: 'Bienestar general, yoga, meditación y flexibilidad',
      icon: Heart,
      color: 'var(--accent-emerald)'
    }
  ]

  // Load chat history on mount
  useEffect(() => {
    const savedChat = localStorage.getItem('focusgym_ai_chat')
    if (savedChat) {
      try {
        setConversaciones(JSON.parse(savedChat))
      } catch (err) {
        console.error('Error al cargar historial de chat:', err)
      }
    }
  }, [])

  // Auto-scroll to the bottom of the chat when new messages are added or when loading starts
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversaciones, cargando])

  const obtenerRecomendacion = async (objetivoText) => {
    if (!objetivoText.trim()) return

    const userMessage = {
      role: 'user',
      text: objetivoText,
      timestamp: new Date().toISOString()
    }

    const updatedConversaciones = [...conversaciones, userMessage]
    setConversaciones(updatedConversaciones)
    setCargando(true)

    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ objetivo: objetivoText })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al obtener la recomendación.')
      }

      const assistantMessage = {
        role: 'assistant',
        text: data.respuesta,
        timestamp: new Date().toISOString()
      }

      const finalConversaciones = [...updatedConversaciones, assistantMessage]
      setConversaciones(finalConversaciones)
      localStorage.setItem('focusgym_ai_chat', JSON.stringify(finalConversaciones))
      
      setNotification({
        type: 'success',
        message: '¡Recomendación inteligente agregada!'
      })
      setObjetivoPersonalizado('')
    } catch (error) {
      console.error('Error al pedir recomendación:', error)
      setNotification({
        type: 'error',
        message: error.message || 'No se pudo conectar con el servidor de IA.'
      })
      // Rollback user message if request failed
      setConversaciones(conversaciones)
    } finally {
      setCargando(false)
    }
  }

  const handlePredefinidoClick = (obj) => {
    setObjetivoSeleccionado(obj.id)
    obtenerRecomendacion(obj.query)
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (!objetivoPersonalizado.trim()) return
    setObjetivoSeleccionado('custom')
    obtenerRecomendacion(objetivoPersonalizado)
  }

  const handleLimpiarHistorial = () => {
    if (window.confirm('¿Está seguro de que desea borrar todo el historial de conversaciones con el coach de IA?')) {
      setConversaciones([])
      localStorage.removeItem('focusgym_ai_chat')
      setNotification({
        type: 'success',
        message: 'Historial de chat borrado.'
      })
      setObjetivoSeleccionado('')
    }
  }

  // Formatting utilities for AI output
  const renderMarkdown = (text) => {
    if (!text) return null

    const lines = text.split('\n')
    return lines.map((line, idx) => {
      let trimmed = line.trim()
      
      if (trimmed === '') return <br key={idx} />

      // Headers
      if (trimmed.startsWith('###') || trimmed.startsWith('##') || trimmed.startsWith('#')) {
        const cleanTitle = trimmed.replace(/^#+\s*/, '')
        return <h4 key={idx} style={{ marginTop: '16px', marginBottom: '8px', color: 'var(--accent-cyan)', fontWeight: 700 }}>{cleanTitle}</h4>
      }

      // Check bold
      const parts = []
      const regexBold = /\*\*(.*?)\*\*/g
      let match
      let lastIndex = 0

      while ((match = regexBold.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index))
        }
        parts.push(<strong key={match.index} style={{ color: 'var(--text-main)' }}>{match[1]}</strong>)
        lastIndex = regexBold.lastIndex
      }
      
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex))
      }

      // Unordered lists
      if (trimmed.startsWith('-') || trimmed.startsWith('*') && !trimmed.startsWith('**')) {
        const listText = line.replace(/^[\s-*]+\s*/, '')
        return (
          <li key={idx} style={{ marginLeft: '16px', listStyleType: 'square', color: 'var(--text-muted)', marginBottom: '4px' }}>
            {renderMarkdownInline(listText)}
          </li>
        )
      }

      // Ordered lists
      const numMatch = trimmed.match(/^(\d+)\.\s(.*)/)
      if (numMatch) {
        return (
          <div key={idx} style={{ display: 'flex', gap: '8px', marginLeft: '6px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>{numMatch[1]}.</span>
            <span style={{ color: 'var(--text-muted)' }}>{renderMarkdownInline(numMatch[2])}</span>
          </div>
        )
      }

      return (
        <p key={idx} style={{ marginBottom: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>
          {parts.length > 0 ? parts : line}
        </p>
      )
    })
  }

  const renderMarkdownInline = (text) => {
    const regexBold = /\*\*(.*?)\*\*/g
    const parts = []
    let lastIndex = 0
    let match

    while ((match = regexBold.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index))
      }
      parts.push(<strong key={match.index} style={{ color: 'var(--text-main)' }}>{match[1]}</strong>)
      lastIndex = regexBold.lastIndex
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex))
    }

    return parts.length > 0 ? parts : text
  }

  return (
    <div className="glass-card accent-indigo">
      
      {/* Card Header with Clear History Button */}
      <div className="card-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="card-icon-container">
            <Sparkles size={20} />
          </div>
          <h2 className="card-title">Chat Coach de IA Personal</h2>
        </div>
        
        {conversaciones.length > 0 && (
          <button
            onClick={handleLimpiarHistorial}
            className="btn-delete"
            title="Borrar historial de chat"
            disabled={cargando}
            style={{ width: '32px', height: '32px' }}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Select Predefined / Type Custom goal */}
      <div className="ai-selector-container" style={{ marginBottom: '20px' }}>
        <p className="ai-selector-label">Define una meta o haz una pregunta al entrenador:</p>
        
        <div className="ai-goals-grid">
          {objetivosPredefinidos.map((obj) => {
            const Icon = obj.icon
            const isActive = objetivoSeleccionado === obj.id
            return (
              <button
                key={obj.id}
                className={`goal-pill ${isActive ? 'active' : ''}`}
                onClick={() => handlePredefinidoClick(obj)}
                disabled={cargando}
                style={{ padding: '8px 4px' }}
              >
                <Icon size={18} style={{ color: isActive ? '#fff' : obj.color }} />
                <span style={{ fontSize: '11px' }}>{obj.titulo}</span>
              </button>
            )
          })}
        </div>

        <form onSubmit={handleCustomSubmit} className="custom-prompt-container">
          <input
            type="text"
            className="custom-prompt-input"
            placeholder="Pregunta o describe tu meta física..."
            value={objetivoPersonalizado}
            onChange={(e) => setObjetivoPersonalizado(e.target.value)}
            disabled={cargando}
          />
          <button type="submit" className="btn-icon-send" disabled={cargando || !objetivoPersonalizado.trim()}>
            <Send size={15} />
          </button>
        </form>
      </div>

      {/* Immersive Scrollable Chat Area */}
      <div 
        style={{
          background: 'rgba(0,0,0,0.2)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          padding: '16px',
          height: '350px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        {conversaciones.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-dark)', textAlign: 'center', padding: '20px' }}>
            <Sparkles size={32} style={{ opacity: 0.2, marginBottom: '12px' }} />
            <p style={{ fontSize: '13px', maxWidth: '280px', lineHeight: 1.5 }}>
              Chatea con tu Coach IA. Elige una meta de arriba o escribe una consulta personalizada. ¡Tu historial de entrenamiento se guardará en tu navegador!
            </p>
          </div>
        ) : (
          conversaciones.map((msg, idx) => {
            const isUser = msg.role === 'user'
            return (
              <div 
                key={idx} 
                style={{
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                {/* Message Bubble */}
                <div 
                  style={{
                    background: isUser ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                    border: isUser ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid var(--border-color)',
                    borderLeft: !isUser ? '3px solid var(--accent-indigo)' : undefined,
                    padding: '12px 16px',
                    borderRadius: isUser ? '16px 16px 0px 16px' : '16px 16px 16px 0px',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                  }}
                >
                  {/* Sender Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '11px', fontWeight: 700, color: isUser ? 'var(--accent-indigo)' : 'var(--accent-cyan)' }}>
                    {isUser ? <User size={12} /> : <Sparkles size={12} />}
                    <span>{isUser ? 'Mi Meta' : 'Coach FocusGym AI'}</span>
                  </div>

                  {/* Message Content */}
                  <div style={{ wordBreak: 'break-word' }}>
                    {isUser ? (
                      <p style={{ color: 'var(--text-main)', fontSize: '14px', margin: 0, fontWeight: 500 }}>{msg.text}</p>
                    ) : (
                      renderMarkdown(msg.text)
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}

        {/* Loading Bubble */}
        {cargando && (
          <div style={{ alignSelf: 'flex-start', maxWidth: '85%' }}>
            <div 
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderLeft: '3px solid var(--accent-indigo)',
                padding: '12px 16px',
                borderRadius: '16px 16px 16px 0px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <div className="pulse-ring" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Coach está pensando...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

    </div>
  )
}
