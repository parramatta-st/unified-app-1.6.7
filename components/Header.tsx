
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Header(){
  const router = useRouter();
  async function logout(){
    try { await fetch('/api/logout',{method:'POST'}); } catch {}
    router.replace('/login');
  }
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">Success <span className="accent">Tutoring</span> <span className="accent">Portal</span></div>
        <nav className="nav">
          <Link className="btn" href="/feedback">Feedback</Link>
          <Link className="btn" href="/print">Print</Link>
          <button className="btn" onClick={logout}>Logout</button>
        </nav>
      </div>
    </header>
  );
}
