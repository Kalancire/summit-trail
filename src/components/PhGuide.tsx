import { MapPin } from 'lucide-react'
import { PH_HIKES } from '../lib/phtrails'
import { mapsLink } from '../lib/safety'

export default function PhGuide() {
  return (
    <div className="mt-4 space-y-3">
      <p className="text-xs text-mute">Popular Philippine hikes. Information is approximate: confirm routes, fees and closures with the local tourism office, check PAGASA weather, and hike with a registered guide.</p>
      {PH_HIKES.map(h => (
        <div key={h.name} className="card rounded-2xl p-4">
          <div className="flex items-start justify-between gap-2">
            <span><b className="text-lg">{h.name}</b><span className="block text-xs text-mute">{h.place}{h.masl ? ` · ${h.masl.toLocaleString()} m` : ''}</span></span>
            <a href={mapsLink(h.lat, h.lng)} target="_blank" rel="noreferrer" className="card flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-accent"><MapPin className="size-4" />Map</a>
          </div>
          <p className="mt-2 text-sm">{h.level} · {h.dist} · {h.time}</p>
          <p className="mt-1 text-xs text-mute">{h.tip}</p>
          {h.warn && <p className="mt-2 text-xs text-amber-300">⚠ {h.warn}</p>}
        </div>
      ))}
    </div>
  )
}
