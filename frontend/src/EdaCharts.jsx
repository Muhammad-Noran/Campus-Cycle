import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function StatChart({ title, path, xKey }) {
  const [data, setData] = useState([])
  const [message, setMessage] = useState('Loading...')

  useEffect(() => {
    fetch(`${API}${path}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((rows) => {
        setData(rows)
        setMessage('')
      })
      .catch(() => setMessage('Could not load this chart.'))
  }, [path])

  return (
    <div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" name="Average rentals per hour" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function WeekendChart() {
  const [data, setData] = useState([])
  const [message, setMessage] = useState('Loading...')

  useEffect(() => {
    fetch(`${API}/stats/weekend`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((rows) => {
        const hours = {}
        rows.forEach((row) => {
          hours[row.hour] = hours[row.hour] || { hour: row.hour }
          hours[row.hour][row.weekend ? 'weekend' : 'weekday'] = row.count
        })
        setData(Object.values(hours))
        setMessage('')
      })
      .catch(() => setMessage('Could not load this chart.'))
  }, [])

  return (
    <div>
      <h3>Weekday and weekend rentals by hour</h3>
      {message && <p>{message}</p>}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="hour" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line dataKey="weekday" name="Weekday" stroke="#2563eb" dot={false} />
          <Line dataKey="weekend" name="Weekend" stroke="#ea580c" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function EdaCharts() {
  return (
    <div>
      <StatChart title="Average rentals by month" path="/stats/monthly" xKey="month" />
      <StatChart title="Average rentals by weather type" path="/stats/weather" xKey="weather" />
      <WeekendChart />
    </div>
  )
}