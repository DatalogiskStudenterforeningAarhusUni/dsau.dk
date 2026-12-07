import pastEvents from "../data/past_events.json";
import sponsorsData from "../data/sponsors.json";
import { useI18n } from "../i18n/I18nContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type Localized = { da: string; en: string }
type Sponsor = { name: string; logo?: string | null; url?: string | null }
type PastEvent = { name: Localized; date: string; sponsors: string[] }

const sponsors = sponsorsData as Record<string, Sponsor>

// Sponsor ids in past_events.json refer to keys in sponsors.json.
// An unknown id still renders (as a placeholder) so a typo is visible on the page.
function resolveSponsor(id: string): Sponsor {
  const sponsor = sponsors[id]
  if (!sponsor) {
    console.warn(`Unknown sponsor id "${id}" in past_events.json – add it to sponsors.json`)
    return { name: id }
  }
  return sponsor
}

function SponsorLogo({ sponsor }: { sponsor: Sponsor }) {
  const logo = sponsor.logo ? (
    <div className="h-16 w-32 rounded-md bg-white p-2 flex items-center justify-center">
      <img src={sponsor.logo} alt={sponsor.name} className="max-h-full max-w-full object-contain" />
    </div>
  ) : (
    // Placeholder until a real logo is added to the sponsor's "logo" field
    <div
      role="img"
      aria-label={`${sponsor.name} logo`}
      className="h-16 w-32 rounded-md border-2 border-dashed border-neutral-300 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-800 flex items-center justify-center text-lg font-semibold text-neutral-500 dark:text-neutral-400"
    >
      {sponsor.name}
    </div>
  )
  return (
    <div className="flex flex-col items-center gap-1">
      {sponsor.url ? <a href={sponsor.url} target="_blank" rel="noreferrer">{logo}</a> : logo}
      <span className="text-sm text-neutral-700 dark:text-neutral-300">{sponsor.name}</span>
    </div>
  )
}

export default function PastEvents() {
  const { t, lang } = useI18n()
  const sorted = [...(pastEvents as PastEvent[])].sort((a, b) => b.date.localeCompare(a.date))
  // Events older than a year are listed in a compact table (names only, no logos)
  const cutoff = new Date()
  cutoff.setFullYear(cutoff.getFullYear() - 1)
  const isOld = (e: PastEvent) => new Date(e.date) < cutoff
  const recent = sorted.filter((e) => !isOld(e))
  const older = sorted.filter(isOld)

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-3 text-foreground dark:text-white">{t('pastEvents.title')}</h2>
      <div className="grid gap-4">
        {recent.map((e) => (
          <Card key={`${e.date}-${e.name.da}`}>
            <CardHeader>
              <CardTitle>{e.name[lang]}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {new Date(e.date).toLocaleDateString(lang === 'da' ? 'da-DK' : 'en-GB', { year: 'numeric', month: 'long' })}
              </p>
            </CardHeader>
            {e.sponsors.length > 0 && (
              <CardContent>
                <p className="text-sm font-medium mb-3">{t('pastEvents.sponsoredBy')}</p>
                <div className="flex flex-wrap gap-6">
                  {e.sponsors.map((id) => <SponsorLogo key={id} sponsor={resolveSponsor(id)} />)}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
      {older.length > 0 && (
        <div className="mt-10">
          <h3 className="text-xl font-semibold mb-3 text-foreground dark:text-white">{t('pastEvents.olderTitle')}</h3>
          <div className="overflow-x-auto rounded-md border border-neutral-200 dark:border-neutral-700">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                <tr>
                  <th className="px-4 py-2 font-medium">{t('pastEvents.event')}</th>
                  <th className="px-4 py-2 font-medium">{t('pastEvents.sponsors')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700 text-neutral-800 dark:text-neutral-200">
                {older.map((e) => (
                  <tr key={`${e.date}-${e.name.da}`}>
                    <td className="px-4 py-2">{e.name[lang]}</td>
                    <td className="px-4 py-2">{e.sponsors.map((id) => resolveSponsor(id).name).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
