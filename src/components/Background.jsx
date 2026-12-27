import { useEffect } from 'react'
// x, y = offset from screen centre (vw, vh), same layout as the reference
const HEX = [[-23,-21,3],[-31,0,7],[-25,20,0],[23,-21,3],[31,0,7],[25,20,0]]
export default function Background({ dim }) {
  useEffect(() => {
    const move = (e) => {
      const s = document.documentElement.style
      s.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3))
      s.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3))
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <div className={`scene ${dim ? 'dim' : ''}`} aria-hidden="true">
      <u className="light" />
      <div className="stage">
        <b className="arc" />
        <s className="axis left" /><s className="axis right" />
        {HEX.map(([x, y, blur], i) => (
          <svg key={i} viewBox="0 0 120 120" style={{ left: `${50 + x}%`, top: `${50 + y}%`, filter: `blur(${blur / 3}px) drop-shadow(0 22px 24px #000c)`, animationDelay: `${-i * 1.9}s` }}>
            <defs><linearGradient id={`hx${i}`} x1={x < 0 ? 1 : 0} y1="0" x2={x < 0 ? 0 : 1} y2="1"><stop stopColor="#77777c" /><stop offset=".45" stopColor="#333337" /><stop offset="1" stopColor="#141416" /></linearGradient></defs>
            <polygon points="60,10 103,35 103,85 60,110 17,85 17,35" fill={`url(#hx${i})`} stroke={`url(#hx${i})`} strokeWidth="14" strokeLinejoin="round" />
          </svg>
        ))}
      </div>
      <u className="grain" />
    </div>
  )
}
