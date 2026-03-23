const LOESSNIG_COORDS = {
  latitude: 51.3005,
  longitude: 12.398,
};

const elements = {
  currentTime:   document.getElementById('currentTime'),
  weatherIcon:   document.getElementById('weatherIcon'),
  weatherSummary:document.getElementById('weatherSummary'),
  temperature:   document.getElementById('temperature'),
  thermFill:     document.getElementById('thermFill'),
  thermLabel:    document.getElementById('thermLabel'),
  clothingIcon:  document.getElementById('clothingIcon'),
  clothingTitle: document.getElementById('clothingTitle'),
  clothingHint:  document.getElementById('clothingHint'),
};

const weatherCodeMap = {
  0:  { label: 'Sonnig',               icon: '☀️' },
  1:  { label: 'Meist sonnig',          icon: '🌤️' },
  2:  { label: 'Teilweise bewölkt',    icon: '⛅' },
  3:  { label: 'Bewölkt',             icon: '☁️' },
  45: { label: 'Nebel',                icon: '🌫️' },
  48: { label: 'Raureif-Nebel',        icon: '🌫️' },
  51: { label: 'Leichter Nieselregen', icon: '🌦️' },
  53: { label: 'Nieselregen',          icon: '🌦️' },
  55: { label: 'Starker Nieselregen',  icon: '🌧️' },
  61: { label: 'Leichter Regen',       icon: '🌦️' },
  63: { label: 'Regen',                icon: '🌧️' },
  65: { label: 'Starker Regen',        icon: '🌧️' },
  71: { label: 'Leichter Schnee',      icon: '🌨️' },
  73: { label: 'Schnee',               icon: '❄️' },
  75: { label: 'Starker Schneefall',   icon: '❄️' },
  80: { label: 'Regenschauer',         icon: '🌦️' },
  81: { label: 'Kräftige Schauer',    icon: '🌧️' },
  82: { label: 'Starke Schauer',       icon: '⛈️' },
  95: { label: 'Gewitter',             icon: '⛈️' },
};

function clothingRecommendation(temp, weatherCode, windspeed) {
  const rainy  = [51,53,55,61,63,65,80,81,82].includes(weatherCode);
  const stormy = [95].includes(weatherCode) || windspeed >= 35;

  if (temp <= 4)  return { icon: '🧥', title: 'Winterjacke',
    hint: 'Sehr kalt! Dicke Jacke und Schal tragen.' };
  if (temp <= 10) return { icon: '🧥', title: 'Warme Jacke',
    hint: 'Es ist frisch – eine warme Jacke ist gut.' };
  if (temp <= 16) return {
    icon:  rainy || stormy ? '🧥' : '👕',
    title: rainy || stormy ? 'Übergangsjacke' : 'Langarmshirt / Hoodie',
    hint:  rainy || stormy ? 'Nimm lieber eine leichte Jacke mit.'
                           : 'Ein Langarmshirt passt heute prima.',
  };
  if (temp <= 22) return {
    icon:  rainy ? '🧥' : '👕',
    title: rainy ? 'Leichte Jacke' : 'T-Shirt',
    hint:  rainy ? 'Mild, aber regnerisch – Jacke mitnehmen.'
                 : 'Angenehm! Ein T-Shirt reicht.',
  };
  return { icon: '👕', title: 'T-Shirt',
    hint: 'Warm! Sonnencreme nicht vergessen.' };
}

function setThermometer(temp) {
  const pct = ((Math.max(-10, Math.min(35, temp)) + 10) / 45) * 100;
  elements.thermFill.style.height     = `${pct}%`;
  elements.thermFill.style.background = temp < 10
    ? 'linear-gradient(180deg,#60a5fa,#0ea5e9)'
    : 'linear-gradient(180deg,#f59e0b,#ef4444)';
  elements.thermLabel.textContent = `${Math.round(temp)} °C`;
}

function getWeatherInfo(code) {
  return weatherCodeMap[code] || { label: 'Unbekannt', icon: '🌈' };
}

async function loadWeather() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LOESSNIG_COORDS.latitude}` +
    `&longitude=${LOESSNIG_COORDS.longitude}` +
    '&current=temperature_2m,weather_code,wind_speed_10m' +
    '&timezone=Europe%2FBerlin';

  const res  = await fetch(url);
  if (!res.ok) throw new Error('Wetterdaten nicht verfügbar.');
  const data = await res.json();
  const cur  = data.current;
  const info = getWeatherInfo(cur.weather_code);

  elements.currentTime.textContent =
    `Stand: ${new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})} Uhr`;
  elements.weatherIcon.textContent    = info.icon;
  elements.weatherSummary.textContent = info.label;
  elements.temperature.textContent    = `${Math.round(cur.temperature_2m)} °C`;

  setThermometer(cur.temperature_2m);

  const rec = clothingRecommendation(
    cur.temperature_2m, cur.weather_code, cur.wind_speed_10m);
  elements.clothingIcon.textContent  = rec.icon;
  elements.clothingTitle.textContent = rec.title;
  elements.clothingHint.textContent  = rec.hint;
}

// Beim Start laden
loadWeather().catch(() => {
  elements.weatherSummary.textContent = 'Wetterdaten nicht erreichbar.';
  elements.clothingTitle.textContent  = 'Auf Nummer sicher gehen';
  elements.clothingHint.textContent   = 'Kurz aus dem Fenster schauen!';
});

// Alle 5 Minuten automatisch aktualisieren
setInterval(() => loadWeather().catch(() => {}), 5 * 60 * 1000);
