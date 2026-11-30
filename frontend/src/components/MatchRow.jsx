import { formatDateTime } from "../config"

// one fixture or result. used on the home page, fixtures page and results page
const MatchRow = ({ match }) => {
  const played = match.status !== "upcoming"
  return (
    <div className="match-row">
      <div className="small muted">
        {match.competition} · {formatDateTime(match.date)}
        {match.status === "live" && <span className="live"> LIVE</span>}
      </div>
      <div className="match-teams">
        <span className="home">{match.homeTeam}</span>
        <span className="score">{played ? `${match.homeScore} - ${match.awayScore}` : "vs"}</span>
        <span className="away">{match.awayTeam}</span>
      </div>
      <div className="small muted">{match.venue}</div>
    </div>
  )
}

export default MatchRow
