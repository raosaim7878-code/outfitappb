// Free Open-Meteo weather & 7-day forecast + geocoding (zero API key required!)

export function describeWeatherCode(code) {
  if (code === 0) return { label: 'Clear', icon: 'sun', advice: 'Light breathable layers' };
  if ([1, 2].includes(code)) return { label: 'Partly Cloudy', icon: 'cloud-sun', advice: 'Versatile mid-weight outfit' };
  if (code === 3) return { label: 'Overcast', icon: 'cloud', advice: 'Soft layers & tonal neutrals' };
  if ([45, 48].includes(code)) return { label: 'Misty', icon: 'cloud-fog', advice: 'Add a structured overshirt or scarf' };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return { label: 'Rain', icon: 'cloud-rain', advice: 'Water-resistant outer & darker soles' };
  }
  if ([71, 73, 75, 85, 86].includes(code)) return { label: 'Snow', icon: 'snowflake', advice: 'Warm wool coat & knit base' };
  if ([95, 96, 99].includes(code)) return { label: 'Storm', icon: 'cloud-lightning', advice: 'Dark shell, boots & compact layers' };
  return { label: 'Mild', icon: 'sun', advice: 'Easy everyday capsule pairing' };
}

export function fallbackForecast() {
  const days = [];
  const sample = [
    { max: 21, min: 11, code: 0, rain: 0 },
    { max: 22, min: 12, code: 2, rain: 10 },
    { max: 19, min: 10, code: 3, rain: 20 },
    { max: 17, min: 9, code: 61, rain: 65 },
    { max: 20, min: 10, code: 1, rain: 5 },
    { max: 23, min: 12, code: 0, rain: 0 },
    { max: 24, min: 13, code: 1, rain: 5 },
  ];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const s = sample[i];
    days.push({
      date: iso,
      tempMax: s.max,
      tempMin: s.min,
      code: s.code,
      rainChance: s.rain,
      ...describeWeatherCode(s.code),
    });
  }
  return {
    current: { temp: 19, code: 1, wind: 11, ...describeWeatherCode(1) },
    daily: days,
    source: 'offline-estimate',
  };
}

export async function fetchForecast(lat = 31.5204, lon = 74.3587) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API unavailable');
    const json = await res.json();
    const currentCode = json.current?.weather_code ?? 0;
    const daily = (json.daily?.time || []).map((date, idx) => {
      const code = json.daily.weather_code?.[idx] ?? 0;
      return {
        date,
        tempMax: Math.round(json.daily.temperature_2m_max?.[idx] ?? 20),
        tempMin: Math.round(json.daily.temperature_2m_min?.[idx] ?? 11),
        rainChance: json.daily.precipitation_probability_max?.[idx] ?? 0,
        code,
        ...describeWeatherCode(code),
      };
    });
    return {
      current: {
        temp: Math.round(json.current?.temperature_2m ?? 20),
        wind: Math.round(json.current?.wind_speed_10m ?? 10),
        code: currentCode,
        ...describeWeatherCode(currentCode),
      },
      daily: daily.length ? daily : fallbackForecast().daily,
      source: 'open-meteo',
    };
  } catch {
    return fallbackForecast();
  }
}

export async function searchCities(query) {
  if (!query || query.trim().length < 2) return [];
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map((r) => ({
      name: r.name,
      country: r.country || r.admin1 || '',
      lat: r.latitude,
      lon: r.longitude,
    }));
  } catch {
    return [];
  }
}
