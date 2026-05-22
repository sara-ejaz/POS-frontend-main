import { useState } from 'react';
import axios from 'axios';

interface LoginProps {
  setToken: (token: string) => void;
}

export default function Login({ setToken }: LoginProps) {
  // Admins are created by super-admin — no self-registration.
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      // Backend accepts: email, username, or name as loginIdentifier
      const res = await axios.post('/api/auth/login', { loginIdentifier, password });
      const user = res.data.user;
      // Only admin and super-admin can access the admin portal
      if (user.role !== 'admin' && user.role !== 'super-admin') {
        setError('Access denied. This portal is for Admins only.');
        return;
      }
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(user));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials. Contact your administrator.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-[-4px_0_24px_-10px_rgba(0,0,0,0.1)]">
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-800 tracking-tight">
            Admin Login
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="text-sm text-center text-red-500">{error}</div>}
          <div className="space-y-4">
            <div>
              <input
                type="text"
                required
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-slate-200 placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] sm:text-sm"
                placeholder="Username or Email"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
              />
            </div>
            <div>
              <input
                type="password"
                required
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-slate-200 placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <div>
            <button type="submit" className="w-full flex items-center justify-center gap-2 py-2 bg-[#0ea5e9] hover:bg-[#0284c7] text-white rounded-lg font-bold transition-colors">
              Sign in
            </button>
          </div>
          <div className="text-center text-sm text-slate-400">
            Contact your Super Admin if you need access.
          </div>
        </form>
      </div>
    </div>
  );
}
