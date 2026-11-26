import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import Img from "../components/Img"
import { formatDate } from "../config"

const Article = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [article, setArticle] = useState(null)

  useEffect(() => {
    api.get(`/news/${id}`)
      .then((res) => setArticle(res.data.result))
      .catch((error) => {
        toast.error(errMsg(error))
        navigate("/news")
      })
  }, [id, navigate])

  if (!article) return <div className="container page muted">Loading...</div>

  return (
    <div className="container page article">
      <p><Link to="/news">← All news</Link></p>
      <p className="small muted">{article.category} · {formatDate(article.publishedAt)}</p>
      <h1>{article.title}</h1>
      <p className="lead">{article.summary}</p>
      <div className="article-cover"><Img src={article.image} alt={article.title} /></div>
      <p className="prose">{article.content}</p>
    </div>
  )
}

export default Article
