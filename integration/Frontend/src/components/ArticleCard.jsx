import { Link } from "react-router-dom"
import { formatDate } from "../config"
import Img from "./Img"

const ArticleCard = ({ article }) => (
  <Link to={`/news/${article._id}`} className="article-card">
    <div className="article-image">
      <Img src={article.image} alt={article.title} />
    </div>
    <div className="small muted">{article.category} · {formatDate(article.publishedAt)}</div>
    <div className="article-title">{article.title}</div>
  </Link>
)

export default ArticleCard
