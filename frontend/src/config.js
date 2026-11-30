// club details live here. change them once and every page updates
export const CLUB_NAME = "KARP FC"
export const CLUB_EMAIL = "info@karpfc.example"
export const CLUB_LOCATION = "Kathmandu, Nepal"
// replace these with the club's real pages
export const SOCIALS = [
  { label: "Instagram", url: "https://www.instagram.com/" },
  { label: "Facebook", url: "https://www.facebook.com/" },
  { label: "YouTube", url: "https://www.youtube.com/" },
]

export const PLACEHOLDER_IMAGE = "/images/placeholder.svg"

export const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"]

export const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-IN")}`

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

export const getAge = (dateOfBirth) => {
  const born = new Date(dateOfBirth)
  const today = new Date()
  let age = today.getFullYear() - born.getFullYear()
  if (today < new Date(today.getFullYear(), born.getMonth(), born.getDate())) age--
  return age
}
