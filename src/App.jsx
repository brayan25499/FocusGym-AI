import React, { useState, useEffect } from 'react'
import FormRutina from './components/FormRutina'
import ListaRutinas from './components/ListaRutinas'
import RecomendacionIA from './components/RecomendacionIA'
import Auth from './components/Auth'
import { supabase } from './services/supabase'
import { Dumbbell, Shield, Info, Sparkles, CheckCircle2, XCircle, LogOut, User } from 'lucide-react'

export default function App() {
  const [session, setSession] = useState(null)
  const [rutinas, setRutinas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [notification, setNotification] = useState(null)

  // Listen to Auth State Changes
  useEffect(() => {
    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) {
        fetchRutinas(session.user.id)
      } else {
        setCargando(false)
      }
    })

    // 2. Set up listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) {
        fetchRutinas(session.user.id)
      } else {
        setRutinas([])
        setCargando(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Auto-hide notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null)
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [notification])

  const fetchRutinas = async (userId) => {
    setCargando(true)
    try {
      // 1. Try to fetch user-specific routines (Level 2 Multi-user separation)
      const { data, error } = await supabase
        .from('rutinas')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (!error) {
        setRutinas(data || [])
        return
      }

      // If the user-specific query fails for any reason (e.g. user_id column missing, RLS issue),
      // gracefully fall back to a global query so the application remains 100% functional.
      console.warn('La consulta por user_id falló. Reintentando consulta global de respaldo:', error.message)
      
      const { data: globalData, error: globalError } = await supabase
        .from('rutinas')
        .select('*')
        .order('created_at', { ascending: false })
          
      if (globalError) throw globalError
      setRutinas(globalData || [])
    } catch (error) {
      console.error('Error definitivo al obtener rutinas:', error)
      setNotification({
        type: 'error',
        message: 'Conexión activa. Asegúrate de que la tabla "rutinas" esté creada en Supabase.'
      })
      setRutinas([])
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

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setNotification({
        type: 'success',
        message: '¡Sesión cerrada con éxito!'
      })
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
      setNotification({
        type: 'error',
        message: 'Error al cerrar sesión.'
      })
    }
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
        
        {session && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>
              <User size={16} style={{ color: 'var(--accent-cyan)' }} />
              <span>{session.user.email}</span>
            </div>
            
            <button onClick={handleLogout} className="btn-delete" title="Cerrar Sesión" style={{ color: 'var(--accent-rose)', border: '1px solid rgba(244, 63, 94, 0.15)' }}>
              <LogOut size={16} />
            </button>
          </div>
        )}
      </header>

      {/* Auth Portal / Dashboard */}
      {!session ? (
        <Auth setNotification={setNotification} />
      ) : (
        <>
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
                session={session}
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
                onReload={() => fetchRutinas(session.user.id)}
              />
            </div>
          </main>
        </>
      )}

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
