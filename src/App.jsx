import { useState, useEffect } from 'react'
import { CONFIG } from './config'
import Login from './components/Login'
import Register from './components/Register'
import Ranking from './components/Ranking'
import { playAtacar, playBonus, playHumillar } from './utils/sounds'

function App() {
  const [usuarios, setUsuarios] = useState(() => {
    const saved = localStorage.getItem('usuarios')
    return saved ? JSON.parse(saved) : []
  })
  const [historial, setHistorial] = useState(() => {
    const saved = localStorage.getItem('historialChayotadas')
    return saved ? JSON.parse(saved) : []
  })
  const [contador, setContador] = useState(() => {
    const saved = localStorage.getItem('contadorChayotadas')
    return saved ? parseInt(saved) : 0
  })
  const [usuarioActual, setUsuarioActual] = useState(() => {
    const saved = localStorage.getItem('usuarioActual')
    return saved ? JSON.parse(saved) : null
  })
  const [mostrarHistorial, setMostrarHistorial] = useState(false)
  const [mostrarRanking, setMostrarRanking] = useState(false)
  const [vistaAuth, setVistaAuth] = useState('login')

  useEffect(() => {
    localStorage.setItem('usuarios', JSON.stringify(usuarios))
    localStorage.setItem('historialChayotadas', JSON.stringify(historial))
    localStorage.setItem('contadorChayotadas', contador.toString())
    localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual))
  }, [usuarios, historial, contador, usuarioActual])

  const esSuper = usuarioActual?.esSuper

  const login = (username, password) => {
    const nombreLimpio = username.trim().toLowerCase()
    
    if (nombreLimpio === CONFIG.SUPER_ADMIN && password === CONFIG.SUPER_PASSWORD) {
      setUsuarioActual({ id: 'super', username: 'admin', esSuper: true })
      return
    }

    const usuarioValido = usuarios.find(u => u.nombre === nombreLimpio && u.password === password)
    if (usuarioValido) {
      setUsuarioActual({ id: usuarioValido.id, username: nombreLimpio, esSuper: false })
    } else {
      alert('Usuario o contraseña incorrectos')
    }
  }

  const register = (username, password, fotoPerfil) => {
    const nombreLimpio = username.trim().toLowerCase()
    
    if (!nombreLimpio || !password) {
      alert('Ingresa usuario y contraseña')
      return
    }
    if (usuarios.find(u => u.nombre === nombreLimpio)) {
      alert('Ese usuario ya existe')
      return
    }
    const nuevoUsuario = { 
      id: Date.now(), 
      nombre: nombreLimpio, 
      password: password, 
      fotoPerfil: fotoPerfil || null,
      numero: contador + 1, 
      chayotadasDia: 0, 
      racha: 0 
    }
    setUsuarios([...usuarios, nuevoUsuario])
    setContador(contador + 1)
    setUsuarioActual({ id: nuevoUsuario.id, username: nombreLimpio, esSuper: false, fotoPerfil: fotoPerfil || null })
    setVistaAuth('login')
  }

  const logout = () => {
    setUsuarioActual(null)
    setVistaAuth('login')
  }

  const getBonusRacha = (chayotadas) => {
    if (chayotadas >= 10) return { nivel: 'LEGENDARIO', color: '#ffd700', mensaje: '🔥 LEGENDARIO PENDEJO' }
    if (chayotadas >= 7) return { nivel: 'EXPERTO', color: '#ff6b6b', mensaje: '⭐ EXPERTO IMBECIL' }
    if (chayotadas >= 5) return { nivel: 'EXCELENTE', color: '#2dc653', mensaje: '✨ EXCELENTE IDIOTA' }
    if (chayotadas >= 3) return { nivel: 'EN RACHA', color: '#c77dff', mensaje: '🔥 EN RACHA DE RETRASADO' }
    return null
  }

  const puedeModificar = (usuarioId) => esSuper || usuarioId !== usuarioActual?.id

  const incrementar = (id) => {
    if (!puedeModificar(id)) return
    const usuario = usuarios.find(u => u.id === id)
    if (usuario) {
      const nuevo = usuario.chayotadasDia + 1
      const racha = usuario.racha + 1
      const bonus = getBonusRacha(nuevo)
      const quien = usuarioActual?.username
      const victima = usuario.nombre
      let mensaje = ''
      
      if (nuevo === 1) {
        mensaje = `${quien} atacó a ${victima}`
      } else if (bonus) {
        mensaje = `${quien} atacó a ${victima} y lo volvió ${bonus.mensaje}`
      } else {
        mensaje = `${quien} atacó a ${victima} (+1)`
      }
      
      if (bonus) {
        playBonus()
      } else {
        playAtacar()
      }
      
      const hoy = new Date().toLocaleDateString('es-ES')
      setHistorial([...historial, { 
        usuario: victima, 
        por: quien, 
        tipo: bonus ? 'BONUS' : '+', 
        detalle: mensaje,
        fecha: hoy, 
        hora: new Date().toLocaleTimeString('es-ES') 
      }])
      setUsuarios(usuarios.map(u => u.id === id ? { ...u, chayotadasDia: nuevo, racha } : u))
    }
  }

  const decrementar = (id) => {
    if (!puedeModificar(id)) return
    const usuario = usuarios.find(u => u.id === id)
    if (usuario) {
      const quien = usuarioActual?.username
      const victima = usuario.nombre
      const mensaje = `${quien} humilló a ${victima} (-1)`
      playHumillar()
      const hoy = new Date().toLocaleDateString('es-ES')
      setHistorial([...historial, { usuario: victima, por: quien, tipo: '-', detalle: mensaje, fecha: hoy, hora: new Date().toLocaleTimeString('es-ES') }])
      setUsuarios(usuarios.map(u => u.id === id && u.chayotadasDia > 0 ? { ...u, chayotadasDia: u.chayotadasDia - 1, racha: 0 } : u))
    }
  }

  const eliminarUsuario = (id) => {
    if (!esSuper) return
    setUsuarios(usuarios.filter(u => u.id !== id))
  }

  const limpiarChayotadas = () => {
    if (!esSuper) return
    setUsuarios(usuarios.map(u => ({ ...u, chayotadasDia: 0, racha: 0 })))
  }

  const resetearTodo = () => {
    if (!esSuper) return
    if (confirm('¿Estás seguro de eliminar TODOS los usuarios (excepto admin)?')) {
      setUsuarios([])
      setHistorial([])
      setContador(0)
    }
  }

  const guardarJSON = () => {
    const data = JSON.stringify({ personas: usuarios, historial }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'chayotadas.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!usuarioActual) {
    if (vistaAuth === 'login') {
      return <Login onLogin={login} onSwitchToRegister={() => setVistaAuth('register')} />
    } else {
      return <Register onRegister={register} onSwitchToLogin={() => setVistaAuth('login')} />
    }
  }

  return (
    <div className="container">
      <div className="header">
        <h1 className="title">Chayotadas</h1>
        <div className="user-info">
          <span className="user-badge">{esSuper && '👑 '}{usuarioActual.username}</span>
          <button onClick={logout} className="btn btn-logout">Salir</button>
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
            {usuarios.filter(u => u.nombre !== CONFIG.SUPER_ADMIN).length === 0 ? (
              <tr><td colSpan="5" className="empty">No hay usuarios</td></tr>
            ) : (
              usuarios.filter(u => u.nombre !== CONFIG.SUPER_ADMIN).map((usuario) => {
                const bonus = getBonusRacha(usuario.chayotadasDia)
                const esMio = usuario.id === usuarioActual.id
                return (
                  <tr key={usuario.id} className={esMio ? 'es-mio' : ''}>
                    <td>{usuario.numero}</td>
                    <td className="nombre-cell">
                      {usuario.fotoPerfil ? (
                        <img src={usuario.fotoPerfil} alt={usuario.nombre} className="user-avatar" />
                      ) : (
                        <span className="user-avatar-placeholder">{usuario.nombre.charAt(0).toUpperCase()}</span>
                      )}
                      <span className="user-name">{usuario.nombre}</span>
                      {esMio && <span className="yo-badge">(tú)</span>}
                    </td>
                    <td>
                      <div className="chayotadas-wrapper">
                        <div className="chayotadas-control">
                          <button onClick={() => decrementar(usuario.id)} className="btn btn-mini" disabled={!puedeModificar(usuario.id)}>-</button>
                          <span className="chayotadas-count">{usuario.chayotadasDia}</span>
                          <button onClick={() => incrementar(usuario.id)} className="btn btn-mini" disabled={!puedeModificar(usuario.id)}>+</button>
                        </div>
                        {bonus && <span className="bonus-badge" style={{ backgroundColor: bonus.color, color: '#1a1a2e' }}>{bonus.mensaje}</span>}
                      </div>
                    </td>
                    <td>
                      <span className="racha-badge" style={{ color: usuario.racha >= 3 ? '#ffd700' : '#c77dff' }}>
                        {usuario.racha >= 3 ? '🔥' : ''} {usuario.racha}
                      </span>
                    </td>
                    <td>
                      {esSuper && <button onClick={() => eliminarUsuario(usuario.id)} className="btn btn-delete">Eliminar</button>}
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
          <button onClick={guardarJSON} className="btn btn-save">Guardar JSON</button>
          {esSuper && <button onClick={limpiarChayotadas} className="btn btn-clear">Limpiar Chayotadas</button>}
          {esSuper && <button onClick={resetearTodo} className="btn btn-danger">Resetear Todo</button>}
          <button onClick={() => setMostrarRanking(!mostrarRanking)} className="btn btn-historial">
            {mostrarRanking ? 'Ocultar' : '🏆 Ranking'}
          </button>
          <button onClick={() => setMostrarHistorial(!mostrarHistorial)} className="btn btn-historial">
            {mostrarHistorial ? 'Ocultar' : 'Ver Historial'}
          </button>
        </div>
      )}

      {mostrarRanking && (
        <Ranking usuarios={usuarios} />
      )}

      {mostrarHistorial && (
        <div className="historial-container">
          <h2 className="historial-title">Historial</h2>
          {historial.length === 0 ? (
            <p className="empty">No hay historial</p>
          ) : (
            <div className="historial-list">
              {[...historial].reverse().map((item, i) => (
                <div key={i} className={`historial-item ${item.tipo === '-' ? 'negativo' : item.tipo === 'BONUS' ? 'bonus' : 'positivo'}`}>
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

export default App