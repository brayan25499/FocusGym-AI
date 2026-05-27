import React, { useState, useEffect } from 'react'
import FormRutina from './components/FormRutina'
import ListaRutinas from './components/ListaRutinas'
import RecomendacionIA from './components/RecomendacionIA'
import { supabase } from './services/supabase'
import { Dumbbell, Shield, Info, Sparkles, CheckCircle2, XCircle } from 'lucide-react'

export default function App() {
  const [rutinas, setRutinas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [notification, setNotification] = useState(null)

  // Fetch routines on mount
  useEffect(() => {
    fetchRutinas()
  }, [])

  // Auto-hide notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null)
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [notification])

  const fetchRutinas = async () => {
    setCargando(true)
    try {
      const { data, error } = await supabase
        .from('rutinas')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setRutinas(data || [])
    } catch (error) {
      console.error('Error al obtener rutinas:', error)
      setNotification({
        type: 'error',
        message: 'Error al conectar con la base de datos Supabase.'
      })
    } finally {
      setCargando(false)
    }
  }

  const handleRutinaAgregada = (nuevaRutina) => {
    setRutinas((prev) => [nuevaRutina, ...prev])
  }

  const handleRutinaEliminada = (idEliminado) => {
    setRutinas((prev) => prev.filter((r) => r.id !== idEliminado))
  }

  return (
    <div className="app-container">
      {/* Toast Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.type === 'success' ? (
            <CheckCircle2 size={18} style={{ color: 'var(--accent-emerald)' }} />
          ) : (
            <XCircle size={18} style={{ color: 'var(--accent-rose)' }} />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="app-header">
        <div className="logo-container">
          <Dumbbell className="logo-icon" size={28} />
          <h1 className="logo-text">FocusGym AI</h1>
          <span className="logo-badge">Smart Coach</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>
          <Shield size={16} style={{ color: 'var(--accent-emerald)' }} />
          <span>Supabase Secure CRUD</span>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-badge">
          <Sparkles size={14} />
          <span>La Revolución del Fitness Inteligente</span>
        </div>
        <h2 className="hero-title">
          Optimiza tu Bienestar Físico y Mental con Inteligencia Artificial
        </h2>
        <p className="hero-description">
          Registra tus entrenamientos diarios de forma estructurada en la nube y obtén al instante guías personalizadas de nutrición, respiración y ejercicios potenciados por Gemini AI.
        </p>
      </section>

      {/* Main Grid Dashboard */}
      <main className="dashboard-grid">
        {/* Left Side: Form & AI */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <FormRutina 
            onRutinaAgregada={handleRutinaAgregada} 
            setNotification={setNotification} 
          />
          
          <RecomendacionIA 
            setNotification={setNotification} 
          />
        </div>

        {/* Right Side: Routine List */}
        <div>
          <ListaRutinas
            rutinas={rutinas}
            cargando={cargando}
            onRutinaEliminada={handleRutinaEliminada}
            setNotification={setNotification}
            onReload={fetchRutinas}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>FocusGym AI &copy; 2026. Todos los derechos reservados.</p>
        <p style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.7 }}>
          <Info size={14} /> Construido con React, Supabase, Vercel Serverless &amp; Gemini AI
        </p>
      </footer>
    </div>
  )
}
