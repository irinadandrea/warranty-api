import { Link } from 'react-router-dom';

export function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
      <img src="/favicon.svg" alt="" width={28} height={28} />
      Vigente
    </Link>
  );
}
