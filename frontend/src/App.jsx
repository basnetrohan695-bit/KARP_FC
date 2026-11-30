import { Link } from "react-router-dom"
import SunwayNavLink from "./SunwayNavLink"
import SunwayRoute from "./SunwayRoute"
import { CLUB_EMAIL, CLUB_LOCATION, CLUB_NAME } from "./config"

const App = () => {
  return (
    <div className="app">
      <SunwayNavLink />
      <main>
        <SunwayRoute />
      </main>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <div className="brand">KARP<span>FC</span></div>
            <p>Football, friends and Kathmandu.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <Link to="/squad">Squad</Link>
            <Link to="/fixtures">Fixtures</Link>
            <Link to="/results">Results</Link>
            <Link to="/product">Shop</Link>
          </div>
          <div>
            <h3>Contact</h3>
            <span>{CLUB_LOCATION}</span>
            <a href={`mailto:${CLUB_EMAIL}`}>{CLUB_EMAIL}</a>
          </div>
        </div>
        <div className="container footer-bottom">© {new Date().getFullYear()} {CLUB_NAME}. Payment is cash on delivery.</div>
      </footer>
    </div>
  )
}

export default App
