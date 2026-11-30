import { Link } from "react-router-dom"
import { money } from "../config"
import Img from "./Img"

const ProductCard = ({ product }) => {
  return (
    <Link to={`/product/${product._id}`} className="product">
      <div className="product-image">
        <Img src={product.image} alt={product.name} />
      </div>
      <div className="small muted">{product.category}</div>
      <div className="product-name">{product.name}</div>
      <div>
        {money(product.price)}
        {product.quantity <= 0 && <span className="muted"> (out of stock)</span>}
      </div>
    </Link>
  )
}

export default ProductCard
