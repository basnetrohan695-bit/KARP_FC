import { Link } from "react-router-dom"
import Img from "./Img"

const PlayerCard = ({ player }) => (
  <Link to={`/squad/${player._id}`} className="player-card">
    <div className="player-photo">
      <Img src={player.image} alt={player.name} />
      <span className="player-number">{player.shirtNumber}</span>
    </div>
    <div className="player-name">{player.name}</div>
    <div className="small muted">{player.position}</div>
  </Link>
)

export default PlayerCard
