import { useEffect, useState } from 'react'

const COLUMNS = [
  ['datetime', 'Date and time'], ['season', 'Season'], ['weather', 'Weather'], ['temp', 'Temp (°C)'],
  ['humidity', 'Humidity (%)'], ['windspeed', 'Wind speed'], ['count', 'Rentals'],
]
const SEASONS = { 1: 'Jan - Mar', 2: 'Apr - Jun', 3: 'Jul - Sep', 4: 'Oct - Dec' }
const WEATHER = { 1: 'Clear', 2: 'Mist / cloudy', 3: 'Light rain / snow', 4: 'Heavy rain / snow' }
const SIZE = 10

export default function RecordsTable({ api, query }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState({ column: 'datetime', desc: false })
  const [position, setPosition] = useState({ query, page: 1 })
  const [data, setData] = useState({ total: 0, rows: [] })
  const [error, setError] = useState('')

  // Go back to page 1 when the filters at the top change
  const page = position.query === query ? position.page : 1
  const pages = Math.max(1, Math.ceil(data.total / SIZE))
  const goTo = (next) => setPosition({ query, page: next })

  useEffect(() => {
    const params = new URLSearchParams(query)
    params.set('page', page)
    params.set('size', SIZE)
    params.set('sort', sort.column)
    params.set('desc', sort.desc)
    params.set('search', search)
    let ignore = false
    fetch(`${api}/records?${params}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((result) => {
        if (ignore) return
        setData(result)
        setError('')
      })
      .catch(() => !ignore && setError('Could not load records.'))
    return () => { ignore = true }
  }, [api, query, page, sort, search])

  const sortBy = (column) => {
    setSort({ column, desc: sort.column === column ? !sort.desc : false })
    goTo(1)
  }

  const show = (row, column) => {
    if (column === 'season') return SEASONS[row.season]
    if (column === 'weather') return WEATHER[row.weather]
    return row[column]
  }

  return (
    <section>
      <h2>Records</h2>
      <div className="filters">
        <label>Search by date
          <input
            type="text"
            placeholder="2012-06-13"
            value={search}
            onChange={(e) => { setSearch(e.target.value); goTo(1) }}
          />
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="scroll">
        <table className="records">
          <thead>
            <tr>
              {COLUMNS.map(([column, title]) => (
                <th key={column}>
                  <button type="button" onClick={() => sortBy(column)}>
                    {title}{sort.column === column ? (sort.desc ? ' ▼' : ' ▲') : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.datetime}>
                {COLUMNS.map(([column]) => <td key={column}>{show(row, column)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <button type="button" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</button>
        {' '}Page {page} of {pages} ({data.total.toLocaleString()} records){' '}
        <button type="button" disabled={page >= pages} onClick={() => goTo(page + 1)}>Next</button>
      </p>
    </section>
  )
}