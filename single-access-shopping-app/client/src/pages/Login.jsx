import React from "react";

export default function Login({ onLogin }) {
  const handleLogin = (e) => {
    e.preventDefault();
    alert("Login successful!");
    onLogin(); // trigger login and show full app
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-header">
          <img src="/logo.png" alt="ShopEasy Logo" className="auth-logo" />
          <h1 className="auth-title">Welcome to ShopEasy 🛍️</h1>
          <p className="auth-subtitle">
            Log in to continue shopping your favorites.
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <input type="email" placeholder="Email" required />
          <input type="password" placeholder="Password" required />
          <button type="submit" className="btn-primary">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
