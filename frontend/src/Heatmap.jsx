const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const HOURS = Array.from({ length: 24 }, (_, i) => i)

export default function Heatmap({ data }) {
  const values = {}
  data.forEach((row) => { values[`${row.weekday}-${row.hour}`] = row.count })
  const max = Math.max(1, ...data.map((row) => row.count))

  return (
    <section>
      <h2>Hour by day heatmap</h2>
      <p>Darker colour means more average rentals. Hover over a box to see the number.</p>
      <div className="scroll">
        <table className="heatmap">
          <thead>
            <tr>
              <th></th>
              {HOURS.map((hour) => <th key={hour}>{hour}</th>)}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((day, weekday) => (
              <tr key={day}>
                <th>{day}</th>
                {HOURS.map((hour) => {
                  const value = values[`${weekday}-${hour}`]
                  return (
                    <td
                      key={hour}
                      title={`${day} ${hour}:00 - ${value ?? 'no data'}`}
                      style={{ background: value === undefined ? '#e5e7eb' : `rgba(37, 99, 235, ${0.05 + 0.95 * (value / max)})` }}
                    />
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}