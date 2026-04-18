import { useState, useRef } from 'react'

export default function Register({ onRegister, onSwitchToLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fotoPerfil, setFotoPerfil] = useState(null)
  const fileInputRef = useRef(null)

  const handleFotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFotoPerfil(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = () => {
    if (!username.trim() || !password) {
      alert('Ingresa usuario y contraseña')
      return
    }
    if (password !== confirmPassword) {
      alert('Las contraseñas no coinciden')
      return
    }
    onRegister(username, password, fotoPerfil)
  }

  return (
    <div className="container">
      <h1 className="title">Chayotadas</h1>
      <div className="login-container">
        <h2 className="login-title">Crear Usuario</h2>
        
        <div className="perfil-foto-container" onClick={() => fileInputRef.current.click()}>
          {fotoPerfil ? (
            <img src={fotoPerfil} alt="Perfil" className="perfil-foto-preview" />
          ) : (
            <div className="perfil-foto-placeholder">
              <span>📷</span>
              <span>Foto de perfil</span>
            </div>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFotoChange}
          style={{ display: 'none' }}
        />
        
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Usuario nuevo..."
          className="input login-input"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña..."
          className="input login-input"
        />
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirmar contraseña..."
          className="input login-input"
        />
        <button onClick={handleSubmit} className="btn btn-add login-btn">
          Crear Cuenta
        </button>
        <button onClick={onSwitchToLogin} className="btn btn-new-user">
          Ya tengo cuenta - Volver
        </button>
      </div>
    </div>
  )
}