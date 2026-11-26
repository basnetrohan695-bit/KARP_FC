import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import ArticleCard from "../components/ArticleCard"
import MatchRow from "../components/MatchRow"
import PlayerCard from "../components/PlayerCard"
import ProductCard from "../components/ProductCard"

const SectionHead = ({ title, to, linkText }) => (
  <div className="between section-head">
    <h2>{title}</h2>
    <Link to={to}>{linkText} →</Link>
  </div>
)

const Home = () => {
  const [data, setData] = useState(null)

  useEffect(() => {
    Promise.all([
      api.get("/player", { params: { limit: 4 } }),
      api.get("/news", { params: { limit: 3 } }),
      api.get("/match", { params: { status: "upcoming,live", limit: 4 } }),
      api.get("/match", { params: { status: "completed", order: "desc", limit: 1 } }),
      api.get("/product", { params: { limit: 4 } }),
    ])
      .then(([players, news, fixtures, results, products]) =>
        setData({
          players: players.data.result,
          news: news.data.result,
          fixtures: fixtures.data.result,
          lastResult: results.data.result[0],
          products: products.data.result,
        })
      )
      .catch((error) => toast.error(errMsg(error)))
  }, [])

  // the match in the big box: a live match first, otherwise the last result, otherwise the next fixture
  const latest = data && (data.fixtures.find((m) => m.status === "live") || data.lastResult || data.fixtures[0])

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Official website</p>
          <h1>KARP <span>FC</span></h1>
          <p className="hero-text">A Kathmandu football club built by friends. Follow the squad, every fixture and every result, and wear the colours.</p>
          <div className="row">
            <Link to="/squad" className="btn">View the squad</Link>
            <Link to="/fixtures" className="btn light">Latest matches</Link>
          </div>
        </div>
      </section>

      {!data ? (
        <p className="container page muted">Loading...</p>
      ) : (
        <div className="container page">
          {latest && (
            <section className="latest-match">
              <p className="eyebrow">{latest.status === "upcoming" ? "Next match" : latest.status === "live" ? "Live now" : "Latest result"}</p>
              <MatchRow match={latest} />
            </section>
          )}

          <section>
            <SectionHead title="First team" to="/squad" linkText="Full squad" />
            {data.players.length === 0 ? (
              <p className="muted">No players added yet. An admin can add them from the Players page.</p>
            ) : (
              <div className="grid">{data.players.map((p) => <PlayerCard key={p._id} player={p} />)}</div>
            )}
          </section>

          <section>
            <SectionHead title="Latest news" to="/news" linkText="All news" />
            {data.news.length === 0 ? (
              <p className="muted">No news yet.</p>
            ) : (
              <div className="grid three">{data.news.map((a) => <ArticleCard key={a._id} article={a} />)}</div>
            )}
          </section>

          <section>
            <SectionHead title="Upcoming fixtures" to="/fixtures" linkText="All fixtures" />
            {data.fixtures.length === 0 ? (
              <p className="muted">No fixtures scheduled.</p>
            ) : (
              <div className="match-list">{data.fixtures.map((m) => <MatchRow key={m._id} match={m} />)}</div>
            )}
          </section>

          <section>
            <SectionHead title="Club shop" to="/product" linkText="Visit the shop" />
            {data.products.length === 0 ? (
              <p className="muted">No merchandise yet.</p>
            ) : (
              <div className="grid">{data.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
            )}
          </section>
        </div>
      )}
    </>
  )
}

export default Home
