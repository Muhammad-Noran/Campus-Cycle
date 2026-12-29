import { useState } from 'react'

export default function PredictForm({ api }) {
  const [form, setForm] = useState({
    date: '2012-06-13', hour: 17, weather: 1, temp: 25, humidity: 60, windspeed: 12, holiday: false,
  })
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const change = (e) => {
    const { name, type, value, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    setResult(null)
  }

  const submit = async (e) => {
    e.preventDefault()
    const date = new Date(`${form.date}T00:00`)
    const month = date.getMonth() + 1
    const weekday = (date.getDay() + 6) % 7 // Monday = 0, same as the training data
    const body = {
      hour: Number(form.hour),
      month,
      weekday,
      season: Math.ceil(month / 3),
      weather: Number(form.weather),
      year: date.getFullYear(),
      holiday: form.holiday ? 1 : 0,
      workingday: weekday < 5 && !form.holiday ? 1 : 0,
      temp: Number(form.temp),
      humidity: Number(form.humidity),
      windspeed: Number(form.windspeed),
    }
    try {
      const res = await fetch(`${api}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error('Request failed')
      setResult((await res.json()).predicted_rentals)
      setError('')
    } catch {
      setResult(null)
      setError('Prediction failed. Is the backend running?')
    }
  }

  const number = (label, name, min, max) => (
    <label>{label}
      <input type="number" step="any" name={name} min={min} max={max} value={form[name]} onChange={change} required />
    </label>
  )

  return (
    <section>
      <h2>Predict rentals</h2>
      <form className="filters" onSubmit={submit}>
        <label>Date
          <input type="date" name="date" min="2011-01-01" max="2012-12-31" value={form.date} onChange={change} required />
        </label>
        <label>Hour (0-23)
          <input type="number" name="hour" min="0" max="23" value={form.hour} onChange={change} required />
        </label>
        <label>Weather
          <select name="weather" value={form.weather} onChange={change}>
            <option value="1">Clear</option>
            <option value="2">Mist / cloudy</option>
            <option value="3">Light rain / snow</option>
            <option value="4">Heavy rain / snow</option>
          </select>
        </label>
        {number('Temperature (°C)', 'temp', 0, 45)}
        {number('Humidity (%)', 'humidity', 0, 100)}
        {number('Wind speed', 'windspeed', 0, 60)}
        <label>Holiday
          <input type="checkbox" name="holiday" checked={form.holiday} onChange={change} />
        </label>
        <button type="submit">Predict</button>
      </form>
      {error && <p className="error">{error}</p>}
      {result !== null && <p className="card"><small>Estimated rentals in that hour</small><strong>{result}</strong></p>}
      <p>
        This is a model estimate, not a live forecast. The linear model tends to guess too high
        for quiet hours and too low for busy hours.
      </p>
    </section>
  )
}