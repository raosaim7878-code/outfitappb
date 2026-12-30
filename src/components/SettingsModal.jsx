import React, { useState, useRef } from 'react';
import { X, MapPin, Download, Upload, RotateCcw, KeyRound, Volume2, VolumeX, Sun, Moon, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { searchCities } from '../utils/weather';
import { exportJsonFile } from '../utils/storage';
import { playTap } from '../utils/sound';

export default function SettingsModal() {
  const {
    state,
    showSettings,
    setShowSettings,
    updateBrand,
    updateSettings,
    importFullState,
    resetAllData,
    toast,
  } = useApp();

  const [cityQuery, setCityQuery] = useState('');
  const [cityResults, setCityResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const fileRef = useRef(null);

  if (!showSettings) return null;

  const handleCitySearch = async () => {
    setSearching(true);
    const res = await searchCities(cityQuery);
    setCityResults(res);
    setSearching(false);
  };

  const handleUseGeo = () => {
    if (!navigator.geolocation) {
      toast('Geolocation unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateBrand({
          city: {
            name: 'My Location',
            country: '',
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          },
        });
        toast('Updated weather to your live GPS!');
      },
      () => toast('Location permission denied — search your city instead.')
    );
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importFullState(JSON.parse(reader.result));
      } catch {
        toast('Could not parse JSON backup');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" onClick={() => setShowSettings(false)}>
      <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="eyebrow">Customize Everything</div>
            <h2 className="section-title">Settings</h2>
          </div>
          <button className="btn-icon" onClick={() => setShowSettings(false)} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Free Forever Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 'var(--r-md)', background: 'var(--sage-soft)', color: 'var(--sage)' }}>
            <ShieldCheck size={22} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>100% Free Forever</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.9 }}>Zero subscriptions, zero Heavy Credits, zero queues. All data stays private on your device.</div>
            </div>
          </div>

          {/* Custom App Name */}
          <div>
            <label className="field-label">Your App Name</label>
            <input
              id="settings-brand-name"
              className="input"
              value={state.brand?.name || ''}
              onChange={(e) => updateBrand({ name: e.target.value })}
              placeholder="Enter your custom app name"
            />
          </div>

          {/* Theme & SFX */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              className="btn btn-secondary"
              onClick={() => { playTap(); updateSettings({ theme: state.theme === 'dark' ? 'light' : 'dark' }); }}
            >
              {state.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              {state.theme === 'dark' ? 'Light Ivory' : 'Studio Dark'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => { playTap(); updateSettings({ sfx: !state.sfx }); }}
            >
              {state.sfx ? <Volume2 size={15} /> : <VolumeX size={15} />}
              SFX: {state.sfx ? 'On' : 'Muted'}
            </button>
          </div>

          {/* Weather City */}
          <div>
            <label className="field-label">Weather City ({state.brand?.city?.name})</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                placeholder="Search city (e.g. Karachi, London, Dubai)"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCitySearch()}
              />
              <button className="btn btn-primary btn-sm" onClick={handleCitySearch} disabled={searching}>
                Find
              </button>
              <button className="btn-icon" onClick={handleUseGeo} title="Use GPS">
                <MapPin size={15} />
              </button>
            </div>
            {cityResults.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
                {cityResults.map((c, i) => (
                  <button
                    key={i}
                    className="btn btn-secondary btn-sm"
                    style={{ justifyContent: 'space-between', borderRadius: 10 }}
                    onClick={() => {
                      updateBrand({ city: c });
                      setCityResults([]);
                      setCityQuery('');
                      toast(`Weather set to ${c.name}`);
                    }}
                  >
                    <span>{c.name}</span>
                    <span style={{ color: 'var(--ink-muted)', fontSize: '0.75rem' }}>{c.country}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Optional BYO AI Key */}
          <div className="tint-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
              <KeyRound size={15} color="var(--accent)" />
              <span className="eyebrow">Optional Cloud AI Key (BYO)</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 10 }}>
              Everything works free without a key. Add your own Gemini or OpenAI key anytime for live LLM stylist notes. Stored only in your browser.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 8 }}>
              <select
                className="select"
                value={state.apiConfig?.provider || 'gemini'}
                onChange={(e) => updateSettings({ apiConfig: { ...state.apiConfig, provider: e.target.value } })}
              >
                <option value="gemini">Gemini</option>
                <option value="openai">OpenAI</option>
              </select>
              <input
                type="password"
                className="input font-mono"
                placeholder="Paste API key (optional)"
                value={state.apiConfig?.key || ''}
                onChange={(e) => updateSettings({ apiConfig: { ...state.apiConfig, key: e.target.value } })}
              />
            </div>
          </div>

          {/* Backup & Reset */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => exportJsonFile(state, `${(state.brand?.name || 'fitvibe').toLowerCase()}-backup.json`)}>
              <Download size={14} />
              Export Backup
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={14} />
              Import Backup
            </button>
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--rose)', marginLeft: 'auto' }} onClick={() => { resetAllData(); setShowSettings(false); }}>
              <RotateCcw size={14} />
              Reset Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
