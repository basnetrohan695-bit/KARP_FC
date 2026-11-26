import { Link, NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "./context/AuthContext"
import { useCart } from "./context/CartContext"

const SunwayNavLink = () => {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  return (
    <header>
      <div className="header">
        <div className="container header-inner">
          <Link to="/" className="brand">KARP<span>FC</span></Link>
          <nav className="nav">
            <NavLink to="/squad">Squad</NavLink>
            <NavLink to="/fixtures">Fixtures</NavLink>
            <NavLink to="/results">Results</NavLink>
            <NavLink to="/news">News</NavLink>
            <NavLink to="/product">Shop</NavLink>
            <NavLink to="/cart">Cart ({count})</NavLink>
            {user ? (
              <>
                <NavLink to="/orders">My orders</NavLink>
                <button className="link-button" onClick={handleLogout}>Log out</button>
              </>
            ) : (
              <>
                <NavLink to="/login">Log in</NavLink>
                <NavLink to="/register">Register</NavLink>
              </>
            )}
          </nav>
        </div>
      </div>
      {user?.role === "admin" && (
        <div className="admin-bar">
          <div className="container header-inner">
            <span className="muted">Admin</span>
            <nav className="nav">
              <NavLink to="/admin/player">Players</NavLink>
              <NavLink to="/admin/match">Matches</NavLink>
              <NavLink to="/admin/news">News</NavLink>
              <NavLink to="/admin/product">Merchandise</NavLink>
              <NavLink to="/admin/order">Orders</NavLink>
              <NavLink to="/admin/user">Users</NavLink>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

export default SunwayNavLink
