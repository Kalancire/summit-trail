import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { checkUpdate, type Upd } from '../lib/update'

export default function UpdateCard() {
  const [u, setU] = useState<Upd | null>(null)
  useEffect(() => { void checkUpdate().then(setU) }, [])
  if (!u) return null
  return (
    <button onClick={() => window.open(u.url, '_blank')} className="card mt-4 flex w-full items-center gap-3 rounded-2xl p-3 text-left">
      <Download className="size-5 text-accent" />
      <span className="flex-1 text-sm"><b>Update available (build {u.build})</b><span className="block text-xs text-mute">Tap to download the new version. Your data stays.</span></span>
    </button>
  )
}
