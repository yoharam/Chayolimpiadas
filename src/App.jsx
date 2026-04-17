import { useState, useEffect } from 'react'

function App() {
  const [nombres, setNombres] = useState(() => {
    const saved = localStorage.getItem('nombres')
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
  const [inputValue, setInputValue] = useState('')
  const [mostrarHistorial, setMostrarHistorial] = useState(false)

  useEffect(() => {
    localStorage.setItem('nombres', JSON.stringify(nombres))
    localStorage.setItem('historialChayotadas', JSON.stringify(historial))
    localStorage.setItem('contadorChayotadas', contador.toString())
  }, [nombres, historial, contador])

  const agregarNombre = () => {
    if (inputValue.trim()) {
      const nuevoContador = contador + 1
      setContador(nuevoContador)
      setNombres([...nombres, { id: Date.now(), nombre: inputValue.trim(), numero: nuevoContador, chayotadasDia: 0 }])
      setInputValue('')
    }
  }

  const incrementarChayotadas = (id) => {
    const nombreObj = nombres.find(n => n.id === id)
    if (nombreObj) {
      const hoy = new Date().toLocaleDateString('es-ES')
      const nuevoHistorial = [...historial, { nombre: nombreObj.nombre, tipo: '+', fecha: hoy, hora: new Date().toLocaleTimeString('es-ES') }]
      setHistorial(nuevoHistorial)
    }
    setNombres(nombres.map(n => n.id === id ? { ...n, chayotadasDia: n.chayotadasDia + 1 } : n))
  }

  const decrementarChayotadas = (id) => {
    const nombreObj = nombres.find(n => n.id === id)
    if (nombreObj) {
      const hoy = new Date().toLocaleDateString('es-ES')
      const nuevoHistorial = [...historial, { nombre: nombreObj.nombre, tipo: '-', fecha: hoy, hora: new Date().toLocaleTimeString('es-ES') }]
      setHistorial(nuevoHistorial)
    }
    setNombres(nombres.map(n => n.id === id && n.chayotadasDia > 0 ? { ...n, chayotadasDia: n.chayotadasDia - 1 } : n))
  }

  const eliminarNombre = (id) => {
    setNombres(nombres.filter(n => n.id !== id))
  }

  const guardarJSON = () => {
    const datosCompletos = { personas: nombres, historial }
    const data = JSON.stringify(datosCompletos, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'chayotadas.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') agregarNombre()
  }

  return (
    <div className="container">
      <h1 className="title">Chayotadas</h1>
      
      <div className="counter">Contador: {contador} chayotada{contador !== 1 ? 's' : ''}</div>
      
      <div className="input-group">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Agregar chayotada..."
          className="input"
        />
        <button onClick={agregarNombre} className="btn btn-add">Agregar</button>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Chayotadas del día</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {nombres.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty">No hay chayotadas</td>
              </tr>
            ) : (
              nombres.map((nombre) => (
                <tr key={nombre.id}>
                  <td>{nombre.numero}</td>
                  <td className="nombre-cell">{nombre.nombre}</td>
                  <td>
                    <div className="chayotadas-control">
                      <button onClick={() => decrementarChayotadas(nombre.id)} className="btn btn-mini">-</button>
                      <span className="chayotadas-count">{nombre.chayotadasDia}</span>
                      <button onClick={() => incrementarChayotadas(nombre.id)} className="btn btn-mini">+</button>
                    </div>
                  </td>
                  <td>
                    <button 
                      onClick={() => eliminarNombre(nombre.id)}
                      className="btn btn-delete"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {nombres.length > 0 && (
        <div className="button-group">
          <button onClick={guardarJSON} className="btn btn-save">
            Guardar JSON
          </button>
          <button onClick={() => setMostrarHistorial(!mostrarHistorial)} className="btn btn-historial">
            {mostrarHistorial ? 'Ocultar Historial' : 'Ver Historial'}
          </button>
        </div>
      )}

      {mostrarHistorial && (
        <div className="historial-container">
          <h2 className="historial-title">Historial de Chayotadas</h2>
          {historial.length === 0 ? (
            <p className="empty">No hay historial</p>
          ) : (
            <div className="historial-list">
              {[...historial].reverse().map((item, index) => (
                <div key={index} className={`historial-item ${item.tipo === '+' ? 'positivo' : 'negativo'}`}>
                  <span className="historial-nombre">{item.nombre}</span>
                  <span className="historial-tipo">{item.tipo === '+' ? '+1' : '-1'}</span>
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