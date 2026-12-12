import { Resend } from 'resend'

export const runtime = 'nodejs'

const resend = new Resend(process.env.RESEND_API_KEY)
const ratemap = new Map<string, number[]>()

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'
  const now = Date.now()
  const hits = (ratemap.get(ip) || []).filter(t => now - t < 3600000)
  if (hits.length >= 3) return Response.json({ error: 'Rate limit' }, { status: 429 })
  ratemap.set(ip, [...hits, now])

  const { name, email, subject, message, hp, elapsed } = await req.json()
  if (hp) return Response.json({ ok: true })
  // Verweildauer serverseitig: Bots, die direkt posten, senden kein elapsed
  if (typeof elapsed !== 'number' || elapsed < 3000) return Response.json({ ok: true })
  if (!name || !email || !message) return Response.json({ error: 'Pflichtfelder fehlen' }, { status: 400 })
  if (message.length > 4000) return Response.json({ error: 'Nachricht zu lang' }, { status: 400 })
  // Werbe-Spam still verwerfen (Name ohne Buchstaben, Links, Spam-Domains)
  if (isAdSpam(name, [subject, message, email].join(' '))) return Response.json({ ok: true })

  const { error } = await resend.emails.send({
    from: 'email-checken.de <noreply@email-checken.de>',
    to: 'email@pan21.com',
    replyTo: email,
    subject: `[email-checken.de] ${subject}`,
    text: `Von: ${name} <${email}>\nBetreff: ${subject}\n\n${message}`,
  })
  // Don't report "sent" to the visitor if Resend rejected the message
  if (error) return Response.json({ error: 'Versand fehlgeschlagen' }, { status: 502 })

  return Response.json({ ok: true })
}

// Werbe-Spam über Kontaktformulare (z. B. "Tan-Through-Bikinis", Dez. 2026):
// Name ohne einen einzigen Buchstaben (z. B. "999999999") oder ein Link im Text.
// Funktionsdeklaration am Dateiende ist gehoistet und überall nutzbar.
function isAdSpam(name: any, text: any): boolean {
  const n = String(name || '').trim();
  if (n && !/\p{L}/u.test(n)) return true;
  const t = String(text || '').toLowerCase();
  if (/https?:\/\/|www\.|\b[a-z0-9-]+\.(store|shop|online|site|xyz|top|click|link)\b/.test(t)) return true;
  return ['tanthroughswim.store', 'keemail.me'].some(d => t.includes(d));
}
