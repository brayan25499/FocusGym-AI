import React, { useState } from 'react'
import { supabase } from '../services/supabase'
import { Dumbbell, Hash, Target, PlusCircle, Loader2 } from 'lucide-react'

export default function FormRutina({ onRutinaAgregada, setNotification, session }) {
  const [ejercicio, setEjercicio] = useState('')
  const [series, setSeries] = useState('')
  const [repeticiones, setRepeticiones] = useState('')
  const [objetivo, setObjetivo] = useState('')
  const [cargando, setCargando] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!ejercicio.trim() || !series || !repeticiones || !objetivo.trim()) {
      setNotification({
        type: 'error',
        message: 'Por favor complete todos los campos de la rutina.'
      })
      return
    }

    setCargando(true)

    try {
      const routineObj = {
        ejercicio: ejercicio.trim(),
        series: parseInt(series),
        repeticiones: parseInt(repeticiones),
        objetivo: objetivo.trim()
      }

      // Attach user ID from active session
      if (session?.user?.id) {
        routineObj.user_id = session.user.id
      }

      let { data, error } = await supabase
        .from('rutinas')
        .insert([routineObj])
        .select()

      // Fallback: If user_id column doesn't exist yet, insert without it
      if (error && (error.code === 'PGRST100' || error.message?.includes('column "user_id"'))) {
        console.warn('user_id column not found in database. Retrying insertion without user_id.')
        delete routineObj.user_id
        
        const response = await supabase
          .from('rutinas')
          .insert([routineObj])
          .select()
          
        if (response.error) throw response.error
        data = response.data
      } else if (error) {
        throw error
      }

      setNotification({
        type: 'success',
        message: '¡Rutina registrada con éxito!'
      })

      // Reset form
      setEjercicio('')
      setSeries('')
      setRepeticiones('')
      setObjetivo('')

      // Notify parent to refresh the list
      if (onRutinaAgregada && data && data.length > 0) {
        onRutinaAgregada(data[0])
      }
    } catch (error) {
      console.error('Error al insertar rutina:', error)
      setNotification({
        type: 'error',
        message: 'Error de conexión con la base de datos Supabase.'
      })
    } finally {
      setCargando(false)
    }
  }


  return (
    <div className="glass-card">
      <div className="card-header">
        <div className="card-icon-container">
          <Dumbbell size={20} />
        </div>
        <h2 className="card-title">Registrar Nueva Rutina</h2>
      </div>

      <form onSubmit={handleSubmit} className="routine-form">
        <div className="form-group">
          <label className="form-label">
            <Dumbbell size={16} /> Ejercicio / Movimiento
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="Ej. Press de Banca, Sentadillas..."
            value={ejercicio}
            onChange={(e) => setEjercicio(e.target.value)}
            disabled={cargando}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              <Hash size={16} /> Series
            </label>
            <input
              type="number"
              className="form-input"
              placeholder="Ej. 4"
              min="1"
              max="20"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              disabled={cargando}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Hash size={16} /> Repeticiones
            </label>
            <input
              type="number"
              className="form-input"
              placeholder="Ej. 10"
              min="1"
              max="100"
              value={repeticiones}
              onChange={(e) => setRepeticiones(e.target.value)}
              disabled={cargando}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <Target size={16} /> Objetivo de Entrenamiento
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="Ej. Ganar masa muscular, Definir abdomen..."
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            disabled={cargando}
            required
          />
        </div>

        <button type="submit" className="btn-primary" disabled={cargando}>
          {cargando ? (
            <>
              <Loader2 className="spin" size={18} /> Registrando...
            </>
          ) : (
            <>
              <PlusCircle size={18} /> Guardar Rutina
            </>
          )}
        </button>
      </form>
    </div>
  )
}
