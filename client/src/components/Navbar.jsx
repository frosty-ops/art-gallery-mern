import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <span className="navbar-brand">Art Gallery</span>
      <div className="navbar-right">
        <span className="muted">
          {user.name} ({user.role})
        </span>
        <button className="btn btn-secondary btn-small" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}

export default Navbar;