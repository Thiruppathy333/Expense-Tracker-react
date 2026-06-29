import { useState } from 'react';

export default function Login({ onLogin, errorMessage }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    onLogin({ username: username.trim(), password });
  };

  return (
    <div className="screen login-screen">
      <div className="card login-card">
        <h1>Expense Tracker Login</h1>
        <p>Admin: admin / admin123 · User: user / user123</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </label>
          {errorMessage && <div className="form-error">{errorMessage}</div>}
          <button type="submit" className="primary-button">
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
