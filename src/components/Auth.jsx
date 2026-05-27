import React, { useState } from 'react'
import { supabase } from '../services/supabase'
import { Shield, Mail, Lock, UserPlus, LogIn, Loader2 } from 'lucide-react'

export default function Auth({ setNotification }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [cargando, setCargando] = useState(false)

  const handleAuth = async (e) => {
    e.preventDefault()

    if (!email.trim() || !password.trim()) {
      setNotification({
        type: 'error',
        message: 'Por favor complete todos los campos.'
      })
      return
    }

    if (password.length < 6) {
      setNotification({
        type: 'error',
        message: 'La contraseña debe tener al menos 6 caracteres.'
      })
      return
    }

    setCargando(true)

    try {
      if (isSignUp) {
        // Sign Up
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password.trim()
        })

        if (error) throw error

        // In Supabase, if email confirmation is enabled, a confirmation email is sent.
        // If disabled, they are logged in immediately. Let's handle both dynamically!
        if (data?.session) {
          setNotification({
            type: 'success',
            message: '¡Cuenta creada y sesión iniciada con éxito!'
          })
        } else {
          setNotification({
            type: 'success',
            message: '¡Registro exitoso! Por favor verifique su correo electrónico para activar la cuenta.'
          })
        }
      } else {
        // Sign In
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim()
        })

        if (error) throw error

        setNotification({
          type: 'success',
          message: '¡Sesión iniciada con éxito!'
        })
      }
    } catch (error) {
      console.error('Error de autenticación:', error)
      setNotification({
        type: 'error',
        message: error.message || 'Error de credenciales. Por favor intente de nuevo.'
      })
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '20px' }}>
      <div className="glass-card accent-indigo" style={{ maxWidth: '440px', width: '100%', padding: '40px 32px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '32px', textAlign: 'center' }}>
          <div className="card-icon-container" style={{ width: '56px', height: '56px', borderRadius: '16px' }}>
            <Shield size={28} />
          </div>
          <h2 className="hero-title" style={{ fontSize: '32px', letterSpacing: '-0.8px' }}>FocusGym AI</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
            {isSignUp 
              ? 'Regístrate gratis para empezar a guardar tus rutinas y chatear con Gemini AI.' 
              : 'Inicia sesión para acceder a tus entrenamientos y asesoría de IA privada.'
            }
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.03)', padding: '6px', borderRadius: '12px', marginBottom: '28px', border: '1px solid var(--border-color)' }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)',
              background: !isSignUp ? 'linear-gradient(135deg, var(--accent-indigo) 0%, var(--accent-cyan) 100%)' : 'transparent',
              color: !isSignUp ? '#fff' : 'var(--text-muted)'
            }}
            onClick={() => setIsSignUp(false)}
            disabled={cargando}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)',
              background: isSignUp ? 'linear-gradient(135deg, var(--accent-indigo) 0%, var(--accent-cyan) 100%)' : 'transparent',
              color: isSignUp ? '#fff' : 'var(--text-muted)'
            }}
            onClick={() => setIsSignUp(true)}
            disabled={cargando}
          >
            Registrarse
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleAuth}>
          <div className="form-group">
            <label className="form-label">
              <Mail size={15} /> Correo Electrónico
            </label>
            <input
              type="email"
              className="form-input"
              placeholder="ejemplo@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={cargando}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '28px' }}>
            <label className="form-label">
              <Lock size={15} /> Contraseña
            </label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={cargando}
              required
            />
            {isSignUp && (
              <span style={{ fontSize: '12px', color: 'var(--text-dark)', marginTop: '6px', display: 'block' }}>
                * Mínimo 6 caracteres
              </span>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={cargando}>
            {cargando ? (
              <>
                <Loader2 className="spin" size={18} /> Procesando...
              </>
            ) : isSignUp ? (
              <>
                <UserPlus size={18} /> Crear Cuenta
              </>
            ) : (
              <>
                <LogIn size={18} /> Iniciar Sesión
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  )
}
