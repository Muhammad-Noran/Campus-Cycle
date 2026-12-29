import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export default function App() {
  const [filters, setFilters] = useState({ start: '', end: '', season: '', weather: '', workingday: '' })
  const [kpis, setKpis] = useState(null)
  const [hourly, setHourly] = useState([])
  const [error, setError] = useState('')

  // Runs when the page opens and again whenever a filter changes
  useEffect(() => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== ''))
    const get = (path) =>
      fetch(`${API}${path}?${params}`).then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
    let ignore = false
    Promise.all([get('/stats/kpis'), get('/stats/hourly')])
      .then(([k, h]) => {
        if (ignore) return
        setKpis(k)
        setHourly(h)
        setError('')
      })
      .catch(() => !ignore && setError('Cannot reach the backend. Is it running?'))
    return () => { ignore = true }
  }, [filters])

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })

  const cards = kpis && [
    ['Total rentals', kpis.total_rentals.toLocaleString()],
    ['Average per hour', kpis.avg_per_hour],
    ['Average per day', kpis.avg_per_day],
    ['Peak hour', kpis.peak_hour === null ? '-' : `${kpis.peak_hour}:00`],
    ['Dates', kpis.from ? `${kpis.from} to ${kpis.to}` : 'No data'],
  ]

  return (
    <main>
      <h1>CampusCycle</h1>
      {error && <p className="error">{error}</p>}

      <div className="filters">
        <label>From <input type="date" name="start" value={filters.start} onChange={change} /></label>
        <label>To <input type="date" name="end" value={filters.end} onChange={change} /></label>
        <label>Season
          <select name="season" value={filters.season} onChange={change}>
            <option value="">All</option>
            <option value="1">Jan - Mar</option>
            <option value="2">Apr - Jun</option>
            <option value="3">Jul - Sep</option>
            <option value="4">Oct - Dec</option>
          </select>
        </label>
        <label>Weather
          <select name="weather" value={filters.weather} onChange={change}>
            <option value="">All</option>
            <option value="1">Clear</option>
            <option value="2">Mist / cloudy</option>
            <option value="3">Light rain / snow</option>
            <option value="4">Heavy rain / snow</option>
          </select>
        </label>
        <label>Day type
          <select name="workingday" value={filters.workingday} onChange={change}>
            <option value="">All</option>
            <option value="1">Working day</option>
            <option value="0">Non-working day</option>
          </select>
        </label>
      </div>

      <div className="cards">
        {cards && cards.map(([title, value]) => (
          <div className="card" key={title}>
            <small>{title}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <h2>Average rentals by hour</h2>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={hourly}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="hour" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" name="Rentals" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </main>
  )
}