import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">🎓 CertVerify</Link>
      <div className="nav-links">
        <Link to="/">Verify Certificate</Link>
        {user ? (
          <>
            {user.role === 'admin' && <Link to="/admin">Dashboard</Link>}
            <span className="nav-user">👤 {user.name}</span>
            <button onClick={handleLogout} className="btn-outline">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
