export default function Tabla({ usuarios, usuarioActual, onIncrementar, onDecrementar, onEliminar, onLimpiar, onGuardar, historial, mostrarHistorial, toggleHistorial }) {
  const esSuper = usuarioActual?.esSuper

  const getBonusRacha = (chayotadas) => {
    if (chayotadas >= 10) return { nivel: 'LEGENDARIO', color: '#ffd700', mensaje: '¡LEGENDARIO! 🔥' }
    if (chayotadas >= 7) return { nivel: 'EXPERTO', color: '#ff6b6b', mensaje: '¡EXPERTO! ⭐' }
    if (chayotadas >= 5) return { nivel: 'EXCELENTE', color: '#2dc653', mensaje: '¡EXCELENTE! ✨' }
    if (chayotadas >= 3) return { nivel: 'EN RACHA', color: '#c77dff', mensaje: '🔥 EN RACHA' }
    return null
  }

  const puedeIncrementar = (usuarioId) => esSuper || usuarioId !== usuarioActual?.id
  const puedeDecrementar = (usuarioId) => esSuper || usuarioId !== usuarioActual?.id

  return (
    <div className="container">
      <div className="header">
        <h1 className="title">Chayotadas</h1>
        <div className="user-info">
          <span className="user-badge">
            {esSuper && '👑 '}
            {usuarioActual?.username}
          </span>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Usuario</th>
              <th>Chayotadas</th>
              <th>Racha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr><td colSpan="5" className="empty">No hay usuarios</td></tr>
            ) : (
              usuarios.map((usuario) => {
                const bonus = getBonusRacha(usuario.chayotadasDia)
                const esMio = usuario.id === usuarioActual?.id
                return (
                  <tr key={usuario.id} className={esMio ? 'es-mio' : ''}>
                    <td>{usuario.numero}</td>
                    <td className="nombre-cell">
                      {usuario.nombre}
                      {esMio && <span className="yo-badge">(tú)</span>}
                      {esSuper && <span className="admin-badge">👑</span>}
                    </td>
                    <td>
                      <div className="chayotadas-wrapper">
                        <div className="chayotadas-control">
                          <button 
                            onClick={() => onDecrementar(usuario.id)} 
                            className="btn btn-mini"
                            disabled={!puedeDecrementar(usuario.id)}
                          >-</button>
                          <span className="chayotadas-count">{usuario.chayotadasDia}</span>
                          <button 
                            onClick={() => onIncrementar(usuario.id)} 
                            className="btn btn-mini"
                            disabled={!puedeIncrementar(usuario.id)}
                          >+</button>
                        </div>
                        {bonus && (
                          <span className="bonus-badge" style={{ backgroundColor: bonus.color, color: '#1a1a2e' }}>
                            {bonus.mensaje}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="racha-badge" style={{ color: usuario.racha >= 3 ? '#ffd700' : '#c77dff' }}>
                        {usuario.racha >= 3 ? '🔥' : ''} {usuario.racha}
                      </span>
                    </td>
                    <td>
                      {esSuper && (
                        <button onClick={() => onEliminar(usuario.id)} className="btn btn-delete">
                          Eliminar
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {usuarios.length > 0 && (
        <div className="button-group">
          <button onClick={onGuardar} className="btn btn-save">Guardar JSON</button>
          {esSuper && (
            <button onClick={onLimpiar} className="btn btn-clear">Limpiar Chayotadas</button>
          )}
          <button onClick={toggleHistorial} className="btn btn-historial">
            {mostrarHistorial ? 'Ocultar Historial' : 'Ver Historial'}
          </button>
        </div>
      )}

      {mostrarHistorial && (
        <div className="historial-container">
          <h2 className="historial-title">Historial</h2>
          {historial.length === 0 ? (
            <p className="empty">No hay historial</p>
          ) : (
            <div className="historial-list">
              {[...historial].reverse().map((item, index) => (
                <div key={index} className={`historial-item ${item.tipo === '-' ? 'negativo' : item.tipo === 'BONUS' ? 'bonus' : 'positivo'}`}>
                  <span className="historial-usuario">{item.usuario}</span>
                  <span className="historial-por">por {item.por}</span>
                  <span className="historial-tipo">{item.detalle}</span>
                  <span className="historial-fecha">{item.fecha} {item.hora}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}