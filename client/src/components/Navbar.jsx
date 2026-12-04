import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">
        <span className="brand-mark" aria-hidden="true">W</span>
        Web Scraper
      </Link>
      {user && (
        <nav className="nav-links">
          <NavLink to="/" end>Scrape</NavLink>
          <NavLink to="/history">Saved pages</NavLink>
          <span className="nav-user">{user.name}</span>
          <button className="btn btn-quiet" onClick={handleLogout}>Log out</button>
        </nav>
      )}
    </header>
  );
}
