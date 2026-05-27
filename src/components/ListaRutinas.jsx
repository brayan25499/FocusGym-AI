import React from 'react'
import { supabase } from '../services/supabase'
import { Trash2, Calendar, Dumbbell, Play, Target, Inbox, RefreshCw } from 'lucide-react'

export default function ListaRutinas({ rutinas, cargando, onRutinaEliminada, setNotification, onReload }) {
  
  const handleEliminar = async (id) => {
    if (!window.confirm('¿Está seguro de que desea eliminar esta rutina de entrenamiento?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('rutinas')
        .delete()
        .eq('id', id)

      if (error) throw error

      setNotification({
        type: 'success',
        message: 'Rutina eliminada con éxito.'
      })

      if (onRutinaEliminada) {
        onRutinaEliminada(id)
      }
    } catch (error) {
      console.error('Error al eliminar rutina:', error)
      setNotification({
        type: 'error',
        message: 'No se pudo eliminar la rutina.'
      })
    }
  }

  const formatFecha = (fechaStr) => {
    if (!fechaStr) return ''
    const fecha = new Date(fechaStr)
    return fecha.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Helper to give appropriate class based on objective keywords
  const getBadgeClass = (objetivo) => {
    const obj = objetivo.toLowerCase()
    if (obj.includes('musculo') || obj.includes('hipertrofia') || obj.includes('masa') || obj.includes('volumen')) {
      return 'badge-musculo'
    }
    if (obj.includes('grasa') || obj.includes('perder') || obj.includes('definir') || obj.includes('peso')) {
      return 'badge-grasa'
    }
    if (obj.includes('cardio') || obj.includes('resistencia') || obj.includes('correr')) {
      return 'badge-cardio'
    }
    return 'badge-default'
  }

  return (
    <div className="glass-card accent-emerald">
      <div className="card-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="card-icon-container">
            <Dumbbell size={20} />
          </div>
          <h2 className="card-title">Mis Rutinas Registradas</h2>
        </div>
        
        {onReload && (
          <button 
            onClick={onReload} 
            className="btn-delete" 
            title="Recargar rutinas"
            style={{ width: '32px', height: '32px' }}
          >
            <RefreshCw size={16} />
          </button>
        )}
      </div>

      {cargando ? (
        <div className="ai-loading">
          <div className="pulse-ring"></div>
          <div className="ai-loading-text">Cargando tu historial...</div>
        </div>
      ) : rutinas.length === 0 ? (
        <div className="empty-state">
          <Inbox size={48} className="empty-icon" />
          <p style={{ fontSize: '18px', fontWeight: 600 }}>Aún no tienes rutinas registradas</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '300px', margin: '0 auto' }}>
            Usa el formulario de la izquierda para guardar tu primer entrenamiento físico y mental.
          </p>
        </div>
      ) : (
        <div className="routine-list-container">
          {rutinas.map((rutina) => (
            <div key={rutina.id} className="routine-card">
              <div className="routine-info">
                <div className="routine-name-row">
                  <span className="routine-name">{rutina.ejercicio}</span>
                  <span className={`routine-badge ${getBadgeClass(rutina.objetivo)}`}>
                    {rutina.objetivo}
                  </span>
                </div>

                <div className="routine-stats">
                  <span className="stat-item" title="Series">
                    <Play size={14} style={{ transform: 'rotate(90deg)' }} />
                    <strong>{rutina.series}</strong> {rutina.series === 1 ? 'Serie' : 'Series'}
                  </span>
                  <span className="stat-item" title="Repeticiones">
                    <RefreshCw size={14} />
                    <strong>{rutina.repeticiones}</strong> {rutina.repeticiones === 1 ? 'Rep' : 'Reps'}
                  </span>
                  <span className="stat-item" title="Fecha">
                    <Calendar size={14} />
                    <span className="routine-date">{formatFecha(rutina.created_at)}</span>
                  </span>
                </div>
              </div>

              <button
                className="btn-delete"
                onClick={() => handleEliminar(rutina.id)}
                title="Eliminar Rutina"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
