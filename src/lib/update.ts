// Free update check: reads the latest GitHub release (no key needed) and compares its build number with this app's build.
const REPO = 'Kalancire/summit-trail'
export const BUILD = Number(import.meta.env.VITE_BUILD) || 0
export type Upd = { build: number; url: string; page: string }
const KEY = 'st.upd'
export async function checkUpdate(force = false): Promise<Upd | null> {
  if (!BUILD) return null
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null') as { at: number; u: Upd | null } | null
    if (!force && c && Date.now() - c.at < 6 * 36e5) return c.u && c.u.build > BUILD ? c.u : null
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`)
    if (!r.ok) return null
    const j = await r.json() as { tag_name: string; html_url: string; assets?: { name: string; browser_download_url: string }[] }
    const build = Number(j.tag_name.replace(/\D/g, '')) || 0
    const apk = j.assets?.find(a => a.name.endsWith('.apk'))
    const u: Upd = { build, url: apk?.browser_download_url ?? j.html_url, page: j.html_url }
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), u }))
    return build > BUILD ? u : null
  } catch { return null }
}
