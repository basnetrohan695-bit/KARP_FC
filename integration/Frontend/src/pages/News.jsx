import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import ArticleCard from "../components/ArticleCard"
import PageHead from "../components/PageHead"

const News = () => {
  const [articles, setArticles] = useState(null)

  useEffect(() => {
    api.get("/news")
      .then((res) => setArticles(res.data.result))
      .catch((error) => {
        toast.error(errMsg(error))
        setArticles([])
      })
  }, [])

  return (
    <>
      <PageHead title="News" />
      <div className="container page">
        {!articles ? (
          <p className="muted">Loading...</p>
        ) : articles.length === 0 ? (
          <p>No news yet.</p>
        ) : (
          <div className="grid three">{articles.map((a) => <ArticleCard key={a._id} article={a} />)}</div>
        )}
      </div>
    </>
  )
}

export default News
