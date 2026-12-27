'use client';
import { useState } from 'react';
import type { Player } from '@/types';

export function Portrait({player, index}: {player:Player; index:number}) {
  const [attempt, setAttempt] = useState(0);
  const sources = [player.headshotTorso,player.headshot].filter(Boolean);
  const raw = sources[attempt];
  const src = raw && raw.includes('photoresources.wtatennis.com') && !/[?&](width|height)=/.test(raw)
    ? raw + (raw.includes('?') ? '&' : '?') + 'height=900' : raw;
  return <div className={raw && raw === player.headshotTorso ? "portrait torso" : "portrait"}>
    {src ? <img key={src} loading={index < 5 ? 'eager':'lazy'} width={200} height={200}
      onError={()=>setAttempt(n=>n+1)} alt={player.displayName} src={src} />
      : <b>{player.firstName[0]}{player.lastName[0]}</b>}
  </div>;
}
