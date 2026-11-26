import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import Img from "../components/Img"
import { formatDate, getAge } from "../config"

const PlayerProfile = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [player, setPlayer] = useState(null)

  useEffect(() => {
    api.get(`/player/${id}`)
      .then((res) => setPlayer(res.data.result))
      .catch((error) => {
        toast.error(errMsg(error))
        navigate("/squad")
      })
  }, [id, navigate])

  if (!player) return <div className="container page muted">Loading...</div>

  const hasStats = player.appearances > 0 || player.goals > 0 || player.assists > 0

  return (
    <div className="container page">
      <p><Link to="/squad">← Back to squad</Link></p>
      <div className="detail">
        <div className="detail-image">
          <Img src={player.image} alt={player.name} />
        </div>
        <div>
          <p className="big-number">{player.shirtNumber}</p>
          <h1>{player.name}</h1>
          <p className="muted">
            {player.position} · {player.nationality}
            {player.dateOfBirth && ` · ${getAge(player.dateOfBirth)} years old (born ${formatDate(player.dateOfBirth)})`}
          </p>
          {player.bio && <p className="prose">{player.bio}</p>}

          {hasStats && (
            <div className="stats">
              <div><strong>{player.appearances}</strong><span>Appearances</span></div>
              <div><strong>{player.goals}</strong><span>Goals</span></div>
              <div><strong>{player.assists}</strong><span>Assists</span></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PlayerProfile
