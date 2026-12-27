import { getAllTournaments, getTournamentById, latestSeason } from '@/lib/data';

function escapeText(input: string) {
  return input.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
}

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get('id');
  if (!id) {
    const season = params.get('season') ?? String(latestSeason);
    const tournaments = getAllTournaments().filter(t => t.dateStart.slice(0, 4) === season);
    if (!tournaments.length) return Response.json({ error: '未知赛季' }, { status: 404 });
    return Response.json({ season, tournaments });
  }
  const t = getTournamentById(id);
  if (!t) return new Response(null, { status: 404 });
  // An all-day event ends at the start of the following day.
  const end = new Date(Date.parse(t.dateEnd) + 86400000).toISOString().slice(0, 10);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AceTrip//WTA Calendar//ZH',
    'BEGIN:VEVENT', 'UID:' + t.id + '@acetrip.cn', 'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + t.dateStart.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + end.replaceAll('-', ''),
    'SUMMARY:' + escapeText(t.nameCn || t.name),
    'LOCATION:' + escapeText(t.cityCn || t.city),
    'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR', '',
  ];
  return new Response(lines.join('\r\n'), { headers: {
    'Content-Type': 'text/calendar; charset=utf-8',
    'Content-Disposition': 'attachment; filename="' + t.id + '.ics"',
  } });
}
