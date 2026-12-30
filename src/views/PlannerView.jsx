import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  Sun,
  Cloud,
  CloudRain,
  Flame,
  Calendar,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playTap } from '../utils/sound';

function DayIcon({ name }) {
  if (name === 'cloud-rain') return <CloudRain size={16} color="var(--cobalt)" />;
  if (name === 'cloud' || name === 'cloud-fog') return <Cloud size={16} color="var(--ink-muted)" />;
  return <Sun size={16} color="var(--amber)" />;
}

export default function PlannerView() {
  const {
    state,
    weather,
    scheduleOutfit,
    toggleDayWorn,
    autoPlanWeek,
    setActiveOutfit,
    setActiveTab,
  } = useApp();

  const days = weather.daily || [];
  const [selectedDate, setSelectedDate] = useState(days[0]?.date || new Date().toISOString().slice(0, 10));
  const [eventInput, setEventInput] = useState('');

  const selectedDay = days.find((d) => d.date === selectedDate) || days[0];
  const entry = state.planner[selectedDate] || {};
  const assignedOutfit = state.outfits.find((o) => o.id === entry.outfitId);

  const formatDay = (iso) => {
    const d = new Date(`${iso}T12:00:00`);
    return {
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  };

  const tomorrow = days[1];
  const tomorrowPlan = tomorrow ? state.planner[tomorrow.date] : null;
  const tomorrowFit = tomorrowPlan ? state.outfits.find((o) => o.id === tomorrowPlan.outfitId) : null;

  return (
    <div className="view-container">
      <div className="page-header">
        <div>
          <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{state.brand?.city?.name} 7-Day Forecast</span>
            <span style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Flame size={13} /> {state.streak}d streak
            </span>
          </div>
          <h1 className="page-title" style={{ marginTop: 6 }}>Weekly Planner</h1>
        </div>
        <button className="btn btn-accent" onClick={autoPlanWeek}>
          <Sparkles size={16} />
          Auto-Plan My Week
        </button>
      </div>

      {/* 7-Day Strip */}
      <div className="week-strip" style={{ marginBottom: 22 }}>
        {days.map((day) => {
          const info = formatDay(day.date);
          const p = state.planner[day.date];
          const fit = p ? state.outfits.find((o) => o.id === p.outfitId) : null;
          const preview = fit ? Object.values(fit.slots || {}).filter(Boolean).slice(0, 2) : [];
          const active = day.date === selectedDate;

          return (
            <div
              key={day.date}
              className={`day-card ${active ? 'active' : ''} ${p?.worn ? 'worn' : ''}`}
              onClick={() => {
                playTap();
                setSelectedDate(day.date);
                setEventInput(p?.event || '');
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div className="eyebrow" style={{ fontSize: '0.64rem' }}>{info.weekday}</div>
                  <div className="font-serif" style={{ fontSize: '1.45rem', lineHeight: 1 }}>{info.num}</div>
                </div>
                <DayIcon name={day.icon} />
              </div>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                {day.tempMax}° / {day.tempMin}°
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, flex: 1 }}>
                {preview.length > 0 ? (
                  preview.map((g) => (
                    <div key={g.id} style={{ borderRadius: 8, overflow: 'hidden', background: '#FAF8F4', border: '1px solid var(--border)' }}>
                      <img src={g.image} alt={g.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))
                ) : (
                  <div style={{ gridColumn: '1 / -1', borderRadius: 10, border: '1px dashed var(--border-strong)', display: 'grid', placeItems: 'center', fontSize: '0.72rem', color: 'var(--ink-faint)' }}>
                    Open
                  </div>
                )}
              </div>

              {p?.event && (
                <div style={{ fontSize: '0.7rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.event}
                </div>
              )}
              {p?.worn && (
                <span className="meta-pill sage" style={{ justifyContent: 'center', fontSize: '0.66rem' }}>
                  <Check size={11} /> Worn
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Day Editor + Tomorrow Widget */}
      <div className="two-col">
        <section className="surface-card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
            <div>
              <div className="eyebrow">
                {selectedDay ? `${formatDay(selectedDay.date).weekday}, ${formatDay(selectedDay.date).month} ${formatDay(selectedDay.date).num}` : 'Selected Day'}
                {selectedDay ? ` · ${selectedDay.tempMax}°C ${selectedDay.label}` : ''}
              </div>
              <h2 className="section-title">{assignedOutfit?.name || 'No outfit assigned'}</h2>
            </div>
            {entry.outfitId && (
              <button
                className={`btn btn-sm ${entry.worn ? 'btn-secondary' : 'btn-primary'}`}
                onClick={() => toggleDayWorn(selectedDate)}
              >
                <Check size={14} /> {entry.worn ? 'Marked Worn' : 'Mark Worn'}
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input
              className="input"
              placeholder="Add event (e.g. Client Dinner, Gym, Wedding)"
              value={eventInput}
              onChange={(e) => setEventInput(e.target.value)}
            />
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => scheduleOutfit(selectedDate, entry.outfitId, eventInput)}
            >
              Save Event
            </button>
          </div>

          <div className="eyebrow" style={{ marginBottom: 8 }}>Assign a saved look</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
            {state.outfits.map((fit) => {
              const isSelected = fit.id === entry.outfitId;
              return (
                <button
                  key={fit.id}
                  onClick={() => scheduleOutfit(selectedDate, fit.id, eventInput)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                    borderRadius: 14, textAlign: 'left',
                    border: isSelected ? '1.5px solid var(--ink)' : '1px solid var(--border)',
                    background: isSelected ? 'var(--bg-elevated)' : 'var(--surface)',
                  }}
                >
                  <div style={{ display: 'flex', gap: 4 }}>
                    {Object.values(fit.slots || {}).filter(Boolean).slice(0, 3).map((g) => (
                      <img key={g.id} src={g.image} alt={g.name} style={{ width: 34, height: 42, borderRadius: 6, objectFit: 'cover', background: '#FAF8F4' }} />
                    ))}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fit.name}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{fit.occasion} · {fit.score}% harmony</div>
                  </div>
                  {isSelected && <Check size={16} color="var(--accent)" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Tomorrow's Fit Home-Screen Widget Preview */}
        <section className="journey-banner">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.72 }}>
              <Calendar size={13} />
              Home Screen Widget Preview
            </div>
            <h3 className="font-serif" style={{ fontSize: '1.9rem', marginTop: 6 }}>Tomorrow’s Fit</h3>
            <p style={{ opacity: 0.8, fontSize: '0.85rem', marginTop: 4 }}>
              {tomorrow ? `${tomorrow.tempMax}°C / ${tomorrow.tempMin}°C · ${tomorrow.label} · ${tomorrow.advice}` : 'Ready for tomorrow.'}
            </p>
          </div>

          {tomorrowFit ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {Object.values(tomorrowFit.slots || {}).filter(Boolean).slice(0, 3).map((g) => (
                <div key={g.id} style={{ aspectRatio: '3 / 4', borderRadius: 12, overflow: 'hidden', background: '#FAF8F4' }}>
                  <img src={g.image} alt={g.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: 24, borderRadius: 14, border: '1px dashed rgba(255,255,255,0.28)', textAlign: 'center', fontSize: '0.84rem' }}>
              Tap Auto-Plan My Week to fill every day with weather-aware looks.
            </div>
          )}

          <button
            className="btn"
            style={{ background: '#FAF8F4', color: '#141413' }}
            onClick={() => {
              if (tomorrowFit) setActiveOutfit(tomorrowFit);
              setActiveTab('tryon');
            }}
          >
            <UserCheck size={15} /> Preview on Persona
          </button>
        </section>
      </div>
    </div>
  );
}
