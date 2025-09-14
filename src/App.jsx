import React, { useState, useEffect } from 'react';

// A helper function to map WMO weather codes to icons and descriptions.
const getWeatherInfo = (code) => {
  const weatherMap = {
    0: { icon: '☀️', description: 'Clear sky' },
    1: { icon: '🌤️', description: 'Mainly clear' },
    2: { icon: '🌥️', description: 'Partly cloudy' },
    3: { icon: '☁️', description: 'Overcast' },
    45: { icon: '🌫️', description: 'Fog' },
    48: { icon: '🌫️', description: 'Depositing rime fog' },
    51: { icon: '💧', description: 'Light drizzle' },
    53: { icon: '💧', description: 'Moderate drizzle' },
    55: { icon: '💧', description: 'Dense drizzle' },
    56: { icon: '🥶', description: 'Light freezing drizzle' },
    57: { icon: '🥶', description: 'Dense freezing drizzle' },
    61: { icon: '🌧️', description: 'Slight rain' },
    63: { icon: '🌧️', description: 'Moderate rain' },
    65: { icon: '🌧️', description: 'Heavy rain' },
    66: { icon: '🥶', description: 'Light freezing rain' },
    67: { icon: '🥶', description: 'Heavy freezing rain' },
    71: { icon: '🌨️', description: 'Slight snow fall' },
    73: { icon: '🌨️', description: 'Moderate snow fall' },
    75: { icon: '🌨️', description: 'Heavy snow fall' },
    77: { icon: '❄️', description: 'Snow grains' },
    80: { icon: '🌦️', description: 'Slight rain showers' },
    81: { icon: '🌦️', description: 'Moderate rain showers' },
    82: { icon: '⛈️', description: 'Violent rain showers' },
    85: { icon: '🌨️', description: 'Slight snow showers' },
    86: { icon: '🌨️', description: 'Heavy snow showers' },
    95: { icon: ' thunderstorms' },
    96: { icon: '⛈️', description: 'Thunderstorm with slight hail' },
    99: { icon: '⛈️', description: 'Thunderstorm with heavy hail' },
  };
  return weatherMap[code] || { icon: '🤷', description: 'Unknown weather' };
};

// --- ICONS ---
const SearchIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>);
const SunIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>);
const MoonIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>);
const LoadingSpinner = () => (<div className="border-4 border-slate-400 border-t-cyan-400 rounded-full w-12 h-12 animate-spin"></div>);

// --- THEME DATA ---
const themes = {
  light: {
    gradient: 'from-sky-300 to-blue-400',
    mainCard: 'bg-white/40 text-slate-800 border-white/50',
    searchBar: 'bg-white/50 placeholder-slate-500 text-slate-900',
    searchButton: 'bg-white/40 hover:bg-white/60 text-slate-700',
    footerText: 'text-slate-600',
    themeButton: 'text-slate-700 hover:bg-white/30',
  },
  dark: {
    gradient: 'from-slate-900 to-black',
    mainCard: 'bg-black/20 text-white border-white/20',
    searchBar: 'bg-black/30 placeholder-slate-300 text-white',
    searchButton: 'bg-white/20 hover:bg-white/30 text-white',
    footerText: 'text-slate-400',
    themeButton: 'text-slate-300 hover:bg-white/10',
  }
};

export default function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userTheme, setUserTheme] = useState(() => localStorage.getItem('theme') || 'auto'); // auto, light, dark
  const [displayTheme, setDisplayTheme] = useState('dark'); // light, dark

  // Effect to sync display theme with user's choice and weather data
  useEffect(() => {
    if (userTheme === 'auto') {
      setDisplayTheme(weatherData?.is_day ? 'light' : 'dark');
    } else {
      setDisplayTheme(userTheme);
    }
    localStorage.setItem('theme', userTheme);
  }, [userTheme, weatherData]);

  // Main weather fetching function
  const fetchWeather = async (cityName) => {
    if (!cityName) {
      setError('Please enter a city name.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`);
      if (!geoResponse.ok) throw new Error("Network response was not ok.");
      const geoData = await geoResponse.json();
      if (!geoData.results?.length) throw new Error(`City "${cityName}" not found.`);

      const { latitude, longitude, name, admin1, country } = geoData.results[0];

      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
      if (!weatherResponse.ok) throw new Error("Failed to fetch weather data.");
      const weatherResult = await weatherResponse.json();
      
      const currentWeatherData = { ...weatherResult.current_weather, name, region: admin1, country };
      setWeatherData(currentWeatherData);
      localStorage.setItem('lastSearchedCity', name);

    } catch (err) {
      setError(err.message);
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  // Initial load effect
  useEffect(() => {
    const savedCity = localStorage.getItem('lastSearchedCity') || 'New York';
    fetchWeather(savedCity);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchWeather(city);
    setCity('');
  };

  const cycleTheme = () => {
    const newTheme = userTheme === 'auto' ? 'light' : userTheme === 'light' ? 'dark' : 'auto';
    setUserTheme(newTheme);
  };
  
  const currentTheme = themes[displayTheme];

  return (
    <div className={`relative min-h-screen w-full bg-gradient-to-br ${currentTheme.gradient} flex flex-col items-center justify-center p-4 font-sans transition-all duration-1000 overflow-hidden`}>
      <div className="absolute top-0 right-0 p-4 z-20">
        <button onClick={cycleTheme} className={`p-3 rounded-full transition-colors ${currentTheme.themeButton}`} aria-label="Toggle theme">
          {userTheme === 'light' ? <SunIcon /> : userTheme === 'dark' ? <MoonIcon /> : <span className="font-bold text-lg">A</span>}
        </button>
      </div>

      <div className="relative w-full max-w-md mx-auto space-y-6 z-10">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-wide" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.3)' }}>
            Weather Now
          </h1>
        </header>

        <form onSubmit={handleSearch} className="flex rounded-full shadow-lg">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search for a city..."
            className={`w-full p-4 rounded-l-full focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-all ${currentTheme.searchBar}`}
            aria-label="City search"
          />
          <button
            type="submit"
            disabled={loading}
            className={`p-4 rounded-r-full font-bold transition-colors flex items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 ${currentTheme.searchButton}`}
            aria-label="Search"
          >
            {loading ? <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div> : <SearchIcon />}
          </button>
        </form>

        <main className={`backdrop-blur-xl border p-6 rounded-2xl shadow-xl min-h-[22rem] flex items-center justify-center transition-colors duration-500 ${currentTheme.mainCard}`}>
          {loading && <LoadingSpinner />}
          {error && <div className="text-center font-semibold text-red-500/80 text-lg">{error}</div>}
          {weatherData && (
            <div className="text-center w-full animate-fade-in space-y-4">
              <div>
                <h2 className="text-4xl font-bold">{weatherData.name}</h2>
                <p className="opacity-80">{weatherData.region}, {weatherData.country}</p>
              </div>
              <div className="flex items-center justify-center gap-4">
                 <div className="text-8xl font-thin tracking-tighter" style={{ textShadow: '3px 3px 6px rgba(0,0,0,0.2)' }}>
                    {Math.round(weatherData.temperature)}<span className="text-4xl align-top opacity-70">&deg;C</span>
                </div>
                <div className="text-6xl">{getWeatherInfo(weatherData.weathercode).icon}</div>
              </div>
              <p className="text-2xl mt-1 capitalize font-medium">{getWeatherInfo(weatherData.weathercode).description}</p>
              <div className="flex justify-center gap-6 pt-4 border-t border-current/20 font-semibold">
                <span>Wind: {weatherData.windspeed} km/h</span>
                <span>Direction: {weatherData.winddirection}&deg;</span>
              </div>
            </div>
          )}
        </main>

        <footer className={`text-center text-sm transition-colors ${currentTheme.footerText}`}>
          <p>Powered by Open-Meteo</p>
        </footer>
      </div>
    </div>
  );
}

