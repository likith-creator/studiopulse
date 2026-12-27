import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
const rise = (d) => ({ initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.8 } })
export default function Landing({ go }) {
  return (
    <section className="hero">
      <h1>
        <motion.span {...rise(0.05)}>Know your</motion.span>
        <motion.span {...rise(0.2)} className="fade">cash before</motion.span>
        <motion.span {...rise(0.35)} className="script">it runs out</motion.span>
      </h1>
      <motion.div {...rise(0.55)} className="pitch">
        <small>(for freelancers)</small>
        <p>A money partner for creative people who would rather create than chase payments.</p>
      </motion.div>
      <button className="cta" onClick={() => go('Dashboard')}>Open dashboard <Send size={15} /></button>
      <div className="ruler" />
    </section>
  )
}
