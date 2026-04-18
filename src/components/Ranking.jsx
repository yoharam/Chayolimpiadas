export default function Ranking({ usuarios }) {
  const ranking = [...usuarios]
    .filter(u => u.nombre !== 'admin')
    .sort((a, b) => b.chayotadasDia - a.chayotadasDia)

  const getMedalla = (posicion) => {
    if (posicion === 0) return { emoji: '🥇', color: '#ffd700' }
    if (posicion === 1) return { emoji: '🥈', color: '#c0c0c0' }
    if (posicion === 2) return { emoji: '🥉', color: '#cd7f32' }
    return null
  }

  return (
    <div className="ranking-container">
      <h2 className="ranking-title">🏆 Ranking del Día</h2>
      {ranking.length === 0 ? (
        <p className="empty">No hay datos</p>
      ) : (
        <div className="ranking-list">
          {ranking.map((usuario, index) => {
            const medalla = getMedalla(index)
            return (
              <div key={usuario.id} className="ranking-item" style={{ borderLeftColor:medalla?.color || '#7b2cbf' }}>
                <span className="ranking-posicion">
                  {medalla?.emoji || `#${index + 1}`}
                </span>
                {usuario.fotoPerfil ? (
                  <img src={usuario.fotoPerfil} alt={usuario.nombre} className="ranking-avatar" />
                ) : (
                  <span className="ranking-avatar-placeholder">{usuario.nombre.charAt(0).toUpperCase()}</span>
                )}
                <span className="ranking-nombre">{usuario.nombre}</span>
                <span className="ranking-puntos">{usuario.chayotadasDia}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}