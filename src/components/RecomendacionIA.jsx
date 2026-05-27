import React, { useState } from 'react'
import { Sparkles, Send, Dumbbell, Flame, Heart, Zap, Shield, AlertCircle } from 'lucide-react'

export default function RecomendacionIA({ setNotification }) {
  const [objetivoSeleccionado, setObjetivoSeleccionado] = useState('')
  const [objetivoPersonalizado, setObjetivoPersonalizado] = useState('')
  const [respuesta, setRespuesta] = useState('')
  const [cargando, setCargando] = useState(false)

  const objetivosPredefinidos = [
    {
      id: 'hipertrofia',
      titulo: 'Ganar Masa Muscular',
      descripcion: 'Entrenamiento de fuerza y volumen',
      query: 'Ganar masa muscular e hipertrofia',
      icon: Dumbbell,
      color: 'var(--accent-cyan)'
    },
    {
      id: 'definicion',
      titulo: 'Perder Grasa',
      descripcion: 'Déficit calórico y tonificación',
      query: 'Perder grasa corporal y tonificación muscular',
      icon: Flame,
      color: 'var(--accent-rose)'
    },
    {
      id: 'resistencia',
      titulo: 'Resistencia',
      descripcion: 'Cardio de alta intensidad y fondo',
      query: 'Mejorar resistencia cardiovascular y estamina',
      icon: Zap,
      color: 'var(--accent-indigo)'
    },
    {
      id: 'bienestar',
      titulo: 'Bienestar / Yoga',
      descripcion: 'Flexibilidad y control del estrés',
      query: 'Bienestar general, yoga, meditación y flexibilidad',
      icon: Heart,
      color: 'var(--accent-emerald)'
    }
  ]

  const obtenerRecomendacion = async (objetivoText) => {
    if (!objetivoText.trim()) return

    setCargando(true)
    setRespuesta('')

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

      setRespuesta(data.respuesta)
      setNotification({
        type: 'success',
        message: '¡Recomendación inteligente generada!'
      })
    } catch (error) {
      console.error('Error al pedir recomendación:', error)
      setNotification({
        type: 'error',
        message: error.message || 'No se pudo conectar con el servidor de IA.'
      })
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

  // A sleek utility to safely render limited markdown tokens (*, **, list items, emojis) 
  // into beautiful styled HTML elements to create a premium, clean output
  const renderMarkdown = (text) => {
    if (!text) return null

    const lines = text.split('\n')
    return lines.map((line, idx) => {
      let trimmed = line.trim()
      
      // Empty line
      if (trimmed === '') return <br key={idx} />

      // Titles/Headers like ### or **Header:** or ##
      if (trimmed.startsWith('###') || trimmed.startsWith('##') || trimmed.startsWith('#')) {
        const cleanTitle = trimmed.replace(/^#+\s*/, '')
        return <h3 key={idx} style={{ marginTop: '20px', color: 'var(--accent-cyan)' }}>{cleanTitle}</h3>
      }

      // Check for bold sections e.g. **text**
      const parts = []
      let temp = line
      const regexBold = /\*\*(.*?)\*\*/g
      let match
      let lastIndex = 0

      while ((match = regexBold.exec(line)) !== null) {
        // Add preceding text
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index))
        }
        // Add bolded text
        parts.push(<strong key={match.index}>{match[1]}</strong>)
        lastIndex = regexBold.lastIndex
      }
      
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex))
      }

      // Unordered list item e.g. - item or * item
      if (trimmed.startsWith('-') || trimmed.startsWith('*') && !trimmed.startsWith('**')) {
        const listText = line.replace(/^[\s-*]+\s*/, '')
        return (
          <li key={idx} style={{ marginLeft: '20px', listStyleType: 'square', color: 'var(--text-muted)' }}>
            {renderMarkdownInline(listText)}
          </li>
        )
      }

      // Ordered list item e.g. 1. item
      const numMatch = trimmed.match(/^(\d+)\.\s(.*)/)
      if (numMatch) {
        return (
          <div key={idx} style={{ display: 'flex', gap: '10px', marginLeft: '10px', marginBottom: '8px' }}>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>{numMatch[1]}.</span>
            <span style={{ color: 'var(--text-muted)' }}>{renderMarkdownInline(numMatch[2])}</span>
          </div>
        )
      }

      return (
        <p key={idx} style={{ marginBottom: '12px', color: 'var(--text-muted)' }}>
          {parts.length > 0 ? parts : line}
        </p>
      )
    })
  }

  // Inline formatting helper for bolding inside lists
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
      <div className="card-header">
        <div className="card-icon-container">
          <Sparkles size={20} />
        </div>
        <h2 className="card-title">Recomendador Inteligente con Gemini AI</h2>
      </div>

      <div className="ai-selector-container">
        <p className="ai-selector-label">1. Selecciona un objetivo predefinido:</p>
        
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
              >
                <Icon size={22} style={{ color: isActive ? '#fff' : obj.color }} />
                <span>{obj.titulo}</span>
              </button>
            )
          })}
        </div>

        <p className="ai-selector-label" style={{ marginTop: '12px' }}>O escribe tu objetivo personalizado:</p>
        
        <form onSubmit={handleCustomSubmit} className="custom-prompt-container">
          <input
            type="text"
            className="custom-prompt-input"
            placeholder="Ej. 'Tengo 45 años, dolor lumbar y quiero mejorar postura'..."
            value={objetivoPersonalizado}
            onChange={(e) => setObjetivoPersonalizado(e.target.value)}
            disabled={cargando}
          />
          <button type="submit" className="btn-icon-send" disabled={cargando || !objetivoPersonalizado.trim()}>
            <Send size={16} />
          </button>
        </form>
      </div>

      <div style={{ marginTop: '28px' }} className="ai-section">
        {cargando ? (
          <div className="ai-recommendation-box">
            <div className="ai-loading">
              <div className="pulse-ring"></div>
              <div className="ai-loading-text">Gemini AI está analizando tus objetivos...</div>
            </div>
          </div>
        ) : respuesta ? (
          <div className="ai-recommendation-box">
            <div className="ai-header-bar">
              <span className="ai-tag">
                <Sparkles size={13} /> Recomendación FocusGym AI
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-dark)' }}>
                Desarrollado con Gemini 1.5 Flash
              </span>
            </div>
            <div className="ai-content">
              {renderMarkdown(respuesta)}
            </div>
          </div>
        ) : (
          <div className="ai-recommendation-box" style={{ color: 'var(--text-dark)', textAlign: 'center', minHeight: '150px' }}>
            <Sparkles size={36} style={{ margin: '0 auto 12px', opacity: 0.2 }} />
            <p style={{ fontSize: '14px', maxWidth: '340px', margin: '0 auto' }}>
              Selecciona uno de los pilares de arriba o ingresa un objetivo personalizado para obtener consejos de entrenamiento inteligente y motivación de nuestra IA.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
