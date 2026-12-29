import { useEffect, useState } from 'react'
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import Heatmap from './Heatmap.jsx'
import PredictForm from './PredictForm.jsx'
import RecordsTable from './RecordsTable.jsx'
import { About, Assistant, Insights } from './InfoPages.jsx'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEATHER = { 1: 'Clear', 2: 'Mist / cloudy', 3: 'Light rain / snow', 4: 'Heavy rain / snow' }

function SimpleBarChart({ title, data, xKey, color }) {
  return (
    <>
      <h2>{title}</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" name="Average rentals" fill={color} />
        </BarChart>
      </ResponsiveContainer>
    </>
  )
}

const PAGES = [
  ['overview', 'Overview'], ['explore', 'Explore Data'], ['insights', 'EDA & Insights'],
  ['predict', 'Predictions'], ['assistant', 'AI Assistant'], ['about', 'About'],
]

// The part of the address after # decides which page is shown
const currentPage = () => {
  const name = window.location.hash.slice(1)
  return PAGES.some(([id]) => id === name) ? name : 'overview'
}

export default function App() {
  const [page, setPage] = useState(currentPage)
  useEffect(() => {
    const update = () => setPage(currentPage())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const [filters, setFilters] = useState({ start: '', end: '', season: '', weather: '', workingday: '' })
  const [kpis, setKpis] = useState(null)
  const [hourly, setHourly] = useState([])
  const [monthly, setMonthly] = useState([])
  const [weekend, setWeekend] = useState([])
  const [weather, setWeather] = useState([])
  const [heatmap, setHeatmap] = useState([])
  const [error, setError] = useState('')
  // The chosen filters as a URL query, e.g. "season=3&weather=1"
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== '')).toString()

  // Runs when the page opens and again whenever a filter changes
  useEffect(() => {
    const get = (path) =>
      fetch(`${API}${path}?${query}`).then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
    let ignore = false
    Promise.all(['kpis', 'hourly', 'monthly', 'weekend', 'weather', 'heatmap'].map((name) => get(`/stats/${name}`)))
      .then(([k, h, m, we, w, hm]) => {
        if (ignore) return
        setKpis(k)
        setHourly(h)
        setMonthly(m.map((row) => ({ ...row, month: MONTHS[row.month - 1] })))
        setWeather(w.map((row) => ({ ...row, weather: WEATHER[row.weather] })))
        // Put weekday and weekend values for the same hour into one row
        const byHour = {}
        we.forEach((row) => {
          byHour[row.hour] = { ...byHour[row.hour], hour: row.hour, [row.weekend ? 'Weekend' : 'Weekday']: row.count }
        })
        setWeekend(Object.values(byHour).sort((a, b) => a.hour - b.hour))
        setHeatmap(hm)
        setError('')
      })
      .catch(() => !ignore && setError('Cannot reach the backend. Is it running?'))
    return () => { ignore = true }
  }, [query])

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })

  const cards = kpis && [
    ['Total rentals', kpis.total_rentals.toLocaleString()],
    ['Average per hour', kpis.avg_per_hour],
    ['Average per day', kpis.avg_per_day],
    ['Peak hour', kpis.peak_hour === null ? '-' : `${kpis.peak_hour}:00`],
    ['Dates', kpis.from ? `${kpis.from} to ${kpis.to}` : 'No data'],
  ]

  const showData = page === 'overview' || page === 'explore'

  return (
    <main>
      <h1>CampusCycle</h1>
      <nav>
        {PAGES.map(([id, title]) => (
          <a key={id} href={`#${id}`} className={page === id ? 'active' : ''}>{title}</a>
        ))}
      </nav>
      {showData && error && <p className="error">{error}</p>}

      {showData && (
          <div className="filters">
            <label>From <input type="date" name="start" min="2011-01-01" max="2012-12-19" value={filters.start} onChange={change} /></label>
            <label>To <input type="date" name="end" min="2011-01-01" max="2012-12-19" value={filters.end} onChange={change} /></label>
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
      )}

      {page === 'overview' && (
        <>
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
        </>
      )}

      {page === 'explore' && (
        <>
          <h2>Weekday vs weekend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weekend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line dataKey="Weekday" stroke="#2563eb" strokeWidth={2} dot={false} />
              <Line dataKey="Weekend" stroke="#ea580c" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>

          <SimpleBarChart title="Average rentals by month" data={monthly} xKey="month" color="#059669" />
          <SimpleBarChart title="Average rentals by weather" data={weather} xKey="weather" color="#7c3aed" />

          <Heatmap data={heatmap} />
          <RecordsTable api={API} query={query} />
        </>
      )}

      {page === 'insights' && <Insights />}
      {page === 'predict' && <PredictForm api={API} />}
      {page === 'assistant' && <Assistant />}
      {page === 'about' && <About />}
    </main>
  )
}