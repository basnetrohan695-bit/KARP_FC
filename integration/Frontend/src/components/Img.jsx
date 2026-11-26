import { PLACEHOLDER_IMAGE } from "../config"

// shows the placeholder if the image is missing or the file doesn't exist yet
const Img = ({ src, alt }) => (
  <img
    src={src || PLACEHOLDER_IMAGE}
    alt={alt}
    onError={(e) => {
      e.currentTarget.onerror = null
      e.currentTarget.src = PLACEHOLDER_IMAGE
    }}
  />
)

export default Img
