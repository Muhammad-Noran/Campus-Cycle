import { useState } from 'react'
import EdaCharts from './EdaCharts.jsx'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const FINDINGS = [
  ['Hour', 'Most bikes are rented at 5 pm, then 6 pm and 8 am. Very few are rented around 4 am.'],
  ['Working days', 'Working days peak around 8 am and 5 pm. Other days are busiest from late morning to afternoon.'],
  ['Month and season', 'January to March is the quietest season and July to September is the busiest.'],
  ['Weather', 'Rentals drop as weather gets worse from type 1 to 3. Type 4 has too few records to trust.'],
  ['Weekday', 'Rentals are almost the same every day, with Sunday slightly lower.'],
  ['Temperature', 'Warmer hours generally have more rentals, but the points are very spread out.'],
  ['Distribution', 'Most hours have few rentals and only a few hours have very high numbers.'],
  ['Correlation', 'Hour and temperature have the strongest positive link with rentals. Humidity has a negative link.'],
]

export function Insights() {
  return (
    <section>
      <h2>EDA and insights</h2>
      <EdaCharts />
      <div className="cards">
        {FINDINGS.map(([title, text]) => (
          <div className="card finding" key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Assistant() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState([])

  const [loading, setLoading] = useState(false)

  async function send() {
    setLoading(true)
    setAnswer('')
    setSources([])
    try {
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })
      const data = await res.json()
      setAnswer(data.answer || data.detail)
      setSources(data.sources || [])
    } catch {
      setAnswer('Could not reach the server. Please check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h2>AI knowledge assistant</h2>
      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask about bike sharing"
      />
      <button onClick={send} disabled={loading || !question.trim()}>
        Ask
      </button>
      {loading && <p>Thinking...</p>}
      <p style={{ whiteSpace: 'pre-wrap' }}>{answer}</p>
      {sources.length > 0 && (
        <div>
          <h3>Retrieved passages</h3>
          <ul>
            {sources.map((s) => (
              <li key={s.number}>
                [{s.number}] {s.file}, page {s.page}
                <p>{s.snippet}...</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export function About() {
  return (
    <section>
      <h2>About and methodology</h2>
      <h3>Data</h3>
      <p>
        Kaggle Bike Sharing Demand training data: 10,886 hourly records from 2011 and 2012.
        It covers only days 1 to 19 of each month.
      </p>
      <h3>Model</h3>
      <p>
        Linear regression using hour, month, weekday, season, weather, year, holiday, working day,
        temperature, humidity and wind speed. The first 80% of records (by date) were used for
        training and the last 20% for testing. Casual and registered counts were left out because
        they add up to the answer.
      </p>
      <table className="records">
        <thead>
          <tr>
            <th>Test result</th>
            <th>MAE</th>
            <th>RMSE</th>
            <th>R&sup2;</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Baseline</td>
            <td>176.6</td>
            <td>233.9</td>
            <td>-0.156</td>
          </tr>
          <tr>
            <td>Linear regression</td>
            <td>98.2</td>
            <td>131.1</td>
            <td>0.637</td>
          </tr>
        </tbody>
      </table>
      <h3>Limitations</h3>
      <p>
        The model guesses too high for quiet hours and too low for busy hours, because a straight
        line cannot follow the sharp daily peaks. It is not a live forecast.
      </p>
    </section>
  )
}