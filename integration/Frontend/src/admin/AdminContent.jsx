import { useEffect, useState } from "react"
import { toast } from "react-toastify"
import api, { errMsg } from "../api"
import { formatDate, formatDateTime } from "../config"

// One admin page for players, matches and news.
// Each type below says which fields the form has and which columns the table shows.
// To add a field to a form, add one line to its "fields" list (and to the schema in Express).
const TYPES = {
  player: {
    title: "Players",
    url: "/player",
    empty: { name: "", shirtNumber: "", position: "Midfielder", nationality: "Nepali", dateOfBirth: "", bio: "", image: "", appearances: 0, goals: 0, assists: 0 },
    fields: [
      { name: "name", label: "Name" },
      { name: "shirtNumber", label: "Shirt number", type: "number" },
      { name: "position", label: "Position", options: ["Goalkeeper", "Defender", "Midfielder", "Forward"] },
      { name: "nationality", label: "Nationality" },
      { name: "dateOfBirth", label: "Date of birth", type: "date" },
      { name: "image", label: "Photo path", placeholder: "/images/players/player10.jpg" },
      { name: "bio", label: "Short biography", type: "textarea" },
      { name: "appearances", label: "Appearances", type: "number" },
      { name: "goals", label: "Goals", type: "number" },
      { name: "assists", label: "Assists", type: "number" },
    ],
    columns: [
      ["No.", (p) => p.shirtNumber],
      ["Name", (p) => p.name],
      ["Position", (p) => p.position],
    ],
  },
  match: {
    title: "Matches",
    url: "/match",
    empty: { homeTeam: "KARP FC", awayTeam: "", date: "", venue: "", competition: "", homeScore: 0, awayScore: 0, status: "upcoming" },
    fields: [
      { name: "homeTeam", label: "Home team" },
      { name: "awayTeam", label: "Away team" },
      { name: "date", label: "Date and time", type: "datetime-local" },
      { name: "venue", label: "Venue" },
      { name: "competition", label: "Competition" },
      { name: "status", label: "Status", options: ["upcoming", "live", "completed"] },
      { name: "homeScore", label: "Home score", type: "number" },
      { name: "awayScore", label: "Away score", type: "number" },
    ],
    columns: [
      ["Date", (m) => formatDateTime(m.date)],
      ["Match", (m) => `${m.homeTeam} vs ${m.awayTeam}`],
      ["Score", (m) => (m.status === "upcoming" ? "-" : `${m.homeScore} - ${m.awayScore}`)],
      ["Status", (m) => m.status],
    ],
  },
  news: {
    title: "News",
    url: "/news",
    empty: { title: "", summary: "", content: "", image: "", category: "Club News", publishedAt: "" },
    fields: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category" },
      { name: "publishedAt", label: "Publication date", type: "date" },
      { name: "image", label: "Cover image path", placeholder: "/images/news/derby-win.jpg" },
      { name: "summary", label: "Short summary", type: "textarea", rows: 2 },
      { name: "content", label: "Article (blank line = new paragraph)", type: "textarea", rows: 10 },
    ],
    columns: [
      ["Date", (a) => formatDate(a.publishedAt)],
      ["Title", (a) => a.title],
      ["Category", (a) => a.category],
    ],
  },
}

// the date inputs need "2026-12-01" or "2026-12-01T15:00", the database sends full dates
const toInputValue = (value, type) => {
  if (value === undefined || value === null || value === "") return "" // careful: 0 is a real value (a score)
  const d = new Date(value)
  if (type === "date") return d.toISOString().slice(0, 10)
  if (type === "datetime-local") return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  return value
}

const AdminContent = ({ type }) => {
  const config = TYPES[type]
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [refresh, setRefresh] = useState(0)
  const [editing, setEditing] = useState(null) // null = form closed, otherwise the item being edited ({} = new)
  const [form, setForm] = useState(config.empty)

  useEffect(() => {
    api.get(config.url)
      .then((res) => setItems(res.data.result))
      .catch((error) => toast.error(errMsg(error)))
      .finally(() => setLoading(false))
  }, [config.url, refresh])

  const openForm = (item) => {
    const values = { ...config.empty }
    config.fields.forEach((f) => {
      if (item && item[f.name] !== undefined) values[f.name] = toInputValue(item[f.name], f.type)
    })
    setForm(values)
    setEditing(item || {})
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    // empty numbers and dates are left out so the database keeps its defaults
    const data = {}
    config.fields.forEach((f) => {
      const isBlank = form[f.name] === "" || form[f.name] === undefined
      const mustHaveValue = f.type === "number" || f.type === "date" || f.type === "datetime-local"
      if (!(isBlank && mustHaveValue)) data[f.name] = form[f.name]
    })

    try {
      if (editing._id) {
        await api.patch(`${config.url}/${editing._id}`, data)
        toast.success("Saved")
      } else {
        await api.post(config.url, data)
        toast.success("Created")
      }
      setEditing(null)
      setRefresh((n) => n + 1)
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm("Delete this? This can't be undone.")) return
    try {
      await api.delete(`${config.url}/${item._id}`)
      toast.success("Deleted")
      setRefresh((n) => n + 1)
    } catch (error) {
      toast.error(errMsg(error))
    }
  }

  return (
    <div className="container page">
      <div className="between">
        <h1>{config.title}</h1>
        {!editing && <button className="btn" onClick={() => openForm(null)}>Add new</button>}
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="form admin-form">
          <h2>{editing._id ? "Edit" : "Add new"}</h2>
          <div className="field-row">
            {config.fields.map((f) => (
              <div className={f.type === "textarea" ? "field full" : "field"} key={f.name}>
                <label htmlFor={f.name}>{f.label}</label>
                {f.options ? (
                  <select id={f.name} name={f.name} value={form[f.name]} onChange={handleChange}>
                    {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea id={f.name} name={f.name} rows={f.rows || 4} value={form[f.name]} onChange={handleChange} required={f.name !== "bio"} />
                ) : (
                  <input
                    id={f.name}
                    name={f.name}
                    type={f.type || "text"}
                    min={f.type === "number" ? 0 : undefined}
                    placeholder={f.placeholder}
                    value={form[f.name]}
                    onChange={handleChange}
                    required={["name", "shirtNumber", "homeTeam", "awayTeam", "date", "title"].includes(f.name)}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="row">
            <button className="btn">Save</button>
            <button type="button" className="btn secondary" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : items.length === 0 ? (
        <p>Nothing here yet. Click "Add new".</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {config.columns.map(([label]) => <th key={label}>{label}</th>)}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  {config.columns.map(([label, show]) => <td key={label}>{show(item)}</td>)}
                  <td className="actions">
                    <button className="link-button" onClick={() => openForm(item)}>Edit</button>
                    <button className="link-button danger" onClick={() => handleDelete(item)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminContent
