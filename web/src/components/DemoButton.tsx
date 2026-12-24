import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../lib/api';
import { startDemo } from '../lib/demo';

export function DemoButton({ className = 'btn btn-main' }: { className?: string }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function start() {
    setBusy(true);
    setError('');
    try {
      await startDemo();
      navigate('/panel');
    } catch (e) {
      logout();
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" className={className} onClick={start} disabled={busy}>
        {busy ? 'Preparando la demo…' : 'Probar la demo'}
      </button>
      {error && <p role="alert" className="mt-2 font-medium text-expired">{error}</p>}
    </div>
  );
}
