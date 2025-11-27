import React, { useEffect, useState, useCallback } from 'react';
import './App.css';

const API_KEY = '22e8a5633d35c779f834dcd9400d47f7';
const BASE_URL = 'http://api.openweathermap.org/data/2.5/weather';

function kelvinToCelsius(k) {
	return (k - 273.15).toFixed(1);
}

function App() {
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [city, setCity] = useState('Toronto');
	const [inputCity, setInputCity] = useState('Toronto');

	const fetchWeather = useCallback(async (cityName) => {
		setLoading(true);
		setError(null);
		try {
			const url = `${BASE_URL}?q=${encodeURIComponent(cityName)}&appid=${API_KEY}`;
			const res = await fetch(url);
			if (!res.ok) throw new Error(`API error: ${res.status}`);
			const json = await res.json();
			if (json.cod && json.cod !== 200) throw new Error(json.message || `API error: ${json.cod}`);
			setData(json);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchWeather(city);
	}, [fetchWeather, city]);

	return (
		<div className="App">
			<header className="App-header">
				<h1>Current Weather — {city}</h1>
				<div className="city-form" style={{ marginBottom: '1rem' }}>
					<input
						type="text"
						value={inputCity}
						onChange={(e) => setInputCity(e.target.value)}
						placeholder="Enter city name"
						aria-label="City"
					/>
					<button
						onClick={() => {
							if (!inputCity.trim()) return setError('Please enter a city name');
							setCity(inputCity.trim());
							fetchWeather(inputCity.trim());
						}}
					>
						Search
					</button>
				</div>
				{loading && <p>Loading...</p>}
				{error && <p className="error">Error: {error}</p>}

				{data && (
					<div className="weather-card">
						<h2>{data.name}, {data.sys?.country}</h2>
						<p><strong>Temperature:</strong> {kelvinToCelsius(data.main.temp)}°C</p>
						<p><strong>Feels like:</strong> {kelvinToCelsius(data.main.feels_like)}°C</p>
						<p><strong>Condition:</strong> {data.weather?.[0]?.description}</p>
						{data.weather?.[0]?.icon && (
							<img
								src={`http://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`}
								alt={data.weather[0].description}
							/>
						)}
						<p><strong>Humidity:</strong> {data.main.humidity}%</p>
						<p><strong>Wind:</strong> {data.wind.speed} m/s</p>
					</div>
				)}

				<div style={{ marginTop: '1rem' }}>
					<button onClick={() => fetchWeather(city)}>Refresh</button>
				</div>
			</header>
		</div>
	);
}

export default App;