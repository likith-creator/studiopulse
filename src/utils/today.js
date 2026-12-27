const n = new Date()
export const TODAY = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
// keeps the sample data the same distance from today
export const shift = (d) => new Date(Date.parse(d) + Date.parse(TODAY) - Date.parse('2026-11-21')).toISOString().slice(0, 10)
