import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import PageHead from "../components/PageHead"
import PlayerCard from "../components/PlayerCard"

const Squad = () => {
  const [players, setPlayers] = useState(null)

  useEffect(() => {
    api.get("/player")
      .then((res) => setPlayers(res.data.result))
      .catch((error) => {
        toast.error(errMsg(error))
        setPlayers([])
      })
  }, [])

  return (
    <>
      <PageHead title="First team" />
      <div className="container page">
        {!players ? (
          <p className="muted">Loading...</p>
        ) : players.length === 0 ? (
          <p>No players added yet.</p>
        ) : (
          <div className="grid">{players.map((p) => <PlayerCard key={p._id} player={p} />)}</div>
        )}
      </div>
    </>
  )
}

export default Squad
