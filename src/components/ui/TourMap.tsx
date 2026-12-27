import type { Tournament } from '@/types';
import { formatDateRange } from '@/lib/data';

const stops = [
  ['us-open', 'New York', 212, 99, -15, 29],
  ['wimbledon', 'London', 360, 77, -19, -18],
  ['roland-garros', 'Paris', 365, 82, 37, 31],
  ['australian-open', 'Melbourne', 650, 256, -27, 30],
] as const;

export function TourMap({ events }: { events: Tournament[] }) {
  return (
    <svg className="tour-map" viewBox="0 0 720 304" aria-label="四大满贯，点击城市查看赛事">
      <image href="/atlas.svg" width="720" height="304" />
      <path className="flight" d="M650 256 Q535 51 365 82 L360 77 Q292 35 212 99" />
      <g className="plane" aria-hidden="true">
        <path fill="#ae4a27" stroke="#fff8e8" d="M17 0Q16 -3 9 -3H4L-6 -15H-10L-5 -3L-12 -2L-16 -7H-19L-17 0L-19 7H-16L-12 2L-5 3L-10 15H-6L4 3H9Q16 3 17 0Z"/>
      </g>
      <g className="postmark" transform="translate(653 21) rotate(10)" aria-hidden="true">
        <rect width="54" height="63" fill="#828956" stroke="#faf5e8" strokeWidth="5" strokeDasharray="3 2"/>
        <g stroke="#fff7dd" fill="none" strokeWidth="1.5">
          <rect x="6" y="6" width="42" height="51"/>
          {[-35,35].map(angle => <g key={angle} transform={'rotate('+angle+' 27 36)'}><ellipse cx="27" cy="23" rx="7" ry="10"/><path d="M27 33V52M24 15V31M30 15V31M21 21H33M21 25H33"/></g>)}
        </g>
        <circle cx="27" cy="49" r="4" fill="#e9d957"/>
        {[22,29,36].map(y => <path key={y} transform={'translate(0 '+y+')'} stroke="#916347" fill="none" d="M-50 0q9 -7 23 0t27 0"/>)}
      </g>
      {stops.map(([slug, city, x, y, dx, dy]) => {
        const event = events.find(t => t.id.startsWith(slug));
        if (!event) return null;
        return <a key={slug} href={'/tournaments/'+event.id} aria-label={city+' '+event.nameCn}>
          <title>{(event.nameCn || event.name) + ' · ' + formatDateRange(event.dateStart,event.dateEnd)}</title>
          <circle cx={x} cy={y} r="6" fill="#bc542f" stroke="#fff6df" strokeWidth="1.5"/>
          <rect x={x+dx-52} y={y+dy-23} width="104" height="36" fill="transparent"/>
          <text x={x+dx} y={y+dy} textAnchor="middle">{city}</text>
        </a>;
      })}
    </svg>
  );
}
