import { useState } from 'react';
import HelperLogin from './Login';
import HelperApp from './App';

export default function HelperRoot() {
  const [authed, setAuthed] = useState(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (!token || !user) return false;
    try {
      const u = JSON.parse(user);
      return u.role === 'staff' && u.subRole === 'helper';
    } catch {
      return false;
    }
  });

  if (!authed) {
    return <HelperLogin onLoginSuccess={() => setAuthed(true)} />;
  }
  return <HelperApp />;
}
