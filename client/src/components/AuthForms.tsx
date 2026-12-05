import type React from "react";

interface AuthFormsProps {
  email: string;
  password: string;
  authError: string | null;
  onEmailChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onLogin: (event: React.FormEvent) => void;
  onRegister: (even: React.FormEvent) => void;
}

export default function AuthForms({
  email,
  password,
  authError,
  onEmailChange,
  onPasswordChange,
  onLogin,
  onRegister,
}: AuthFormsProps) {
  return (
    <div>
      <form onSubmit={onLogin}>
        <h2>Login</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={onEmailChange}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={onPasswordChange}
          required
        />
        <button type="submit">
          Login
        </button>
      </form>

      <form onSubmit={onRegister}>
        <h2>Register</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={onEmailChange}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={onPasswordChange}
          required
        />
        <button type="submit">
          Register
        </button>
      </form>
      {authError && <p>{authError}</p>}
    </div>
  )
}