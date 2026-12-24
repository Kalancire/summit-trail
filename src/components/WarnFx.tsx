import { useEffect, useState } from 'react'

export default function WarnFx() {
  const [k, setK] = useState(0), [lv, setLv] = useState<'warn' | 'alarm'>('warn')
  useEffect(() => {
    const h = (e: Event) => { setLv((e as CustomEvent<'warn' | 'alarm'>).detail); setK(n => n + 1) }
    window.addEventListener('st-warn', h); return () => window.removeEventListener('st-warn', h)
  }, [])
  return k ? <div key={k} className={`warn-flash ${lv === 'alarm' ? 'strong' : ''}`} aria-hidden="true" /> : null
}
