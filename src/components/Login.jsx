import { useState } from 'react'

export default function Login({ onLogin, onSwitchToRegister }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = () => {
    onLogin(username, password)
    setUsername('')
    setPassword('')
  }

  return (
    <div className="container">
      <h1 className="title">Chayotadas</h1>
      <div className="login-container">
        <h2 className="login-title">Iniciar Sesión</h2>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Usuario..."
          className="input login-input"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña..."
          className="input login-input"
        />
        <button onClick={handleLogin} className="btn btn-add login-btn">
          Entrar
        </button>
        <button onClick={onSwitchToRegister} className="btn btn-new-user">
          Crear Nuevo Usuario
        </button>
      </div>
    </div>
  )
}