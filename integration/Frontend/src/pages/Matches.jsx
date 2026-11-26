import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import MatchRow from "../components/MatchRow"
import PageHead from "../components/PageHead"

// one page for both: <Matches mode="fixtures" /> and <Matches mode="results" />
const Matches = ({ mode }) => {
  const isFixtures = mode === "fixtures"
  const [matches, setMatches] = useState(null)

  useEffect(() => {
    const params = isFixtures
      ? { status: "upcoming,live", order: "asc" } // soonest first
      : { status: "completed", order: "desc" } // newest first
    api.get("/match", { params })
      .then((res) => setMatches(res.data.result))
      .catch((error) => {
        toast.error(errMsg(error))
        setMatches([])
      })
  }, [isFixtures])

  return (
    <>
      <PageHead title={isFixtures ? "Fixtures" : "Results"} />
      <div className="container page">
        {!matches ? (
          <p className="muted">Loading...</p>
        ) : matches.length === 0 ? (
          <p>{isFixtures ? "No upcoming fixtures." : "No results yet."}</p>
        ) : (
          <div className="match-list">{matches.map((m) => <MatchRow key={m._id} match={m} />)}</div>
        )}
      </div>
    </>
  )
}

export default Matches
