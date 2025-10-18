document.addEventListener("DOMContentLoaded", () => {
  const API_KEY = "1ecc7946a60cbc496189e31aabc09b72";
  const WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
  const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

  const cityInput = document.getElementById("cityInput");
  const errorDiv = document.getElementById("error");
  const loadingDiv = document.getElementById("loading");
  const weatherInfo = document.getElementById("weatherInfo");

  cityInput.addEventListener("keypress", e => {
    if (e.key === "Enter") getWeather();
  });

  window.getWeather = async function () {
    const city = cityInput.value.trim();
    if (!city) return showError("Please enter a city name.");

    showLoading();

    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`${WEATHER_URL}?q=${city}&appid=${API_KEY}&units=metric`),
        fetch(`${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric`)
      ]);

      if (!weatherRes.ok) throw new Error("City not found");
      const weatherData = await weatherRes.json();
      const forecastData = await forecastRes.json();

      displayWeather(weatherData);
      displayForecast(forecastData);
    } catch (err) {
      showError(err.message);
    }
  };

  function displayWeather(data) {
    const { main, weather, wind, sys, clouds, coord, visibility } = data;

    const temp = Math.round(main.temp);
    const feelsLike = Math.round(main.feels_like);
    const tempMin = Math.round(main.temp_min);
    const tempMax = Math.round(main.temp_max);

    document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById("lat").textContent = coord.lat.toFixed(2);
    document.getElementById("lon").textContent = coord.lon.toFixed(2);

    document.getElementById("descriptionText").textContent = weather[0].description;
    document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${weather[0].icon}@4x.png`;

    document.getElementById("temp").textContent = `${temp}°C`;
    document.getElementById("feelsLike").textContent = `${feelsLike}°C`;
    document.getElementById("tempMin").textContent = `${tempMin}°C`;
    document.getElementById("tempMax").textContent = `${tempMax}°C`;

    document.getElementById("humidity").textContent = `${main.humidity}%`;
    document.getElementById("pressure").textContent = `${main.pressure} hPa`;
    document.getElementById("windSpeed").textContent = `${wind.speed} m/s`;
    document.getElementById("windDir").textContent = `${wind.deg}°`;
    document.getElementById("windGust").textContent = wind.gust ? `${wind.gust} m/s` : "—";
    document.getElementById("clouds").textContent = `${clouds.all}%`;
    document.getElementById("visibility").textContent = `${(visibility / 1000).toFixed(1)} km`;
    document.getElementById("sunrise").textContent = formatTime(sys.sunrise, data.timezone);
    document.getElementById("sunset").textContent = formatTime(sys.sunset, data.timezone);

    hideError();
    loadingDiv.style.display = "none";
    weatherInfo.style.display = "block";
  }

  function displayForecast(data) {
    const forecastDiv = document.getElementById("forecast");
    forecastDiv.innerHTML = "";

    const days = {};
    data.list.forEach(entry => {
      const date = new Date(entry.dt_txt).toLocaleDateString(undefined, { weekday: "short" });
      if (!days[date]) days[date] = entry;
    });

    Object.entries(days).slice(0, 5).forEach(([day, entry]) => {
      const temp = Math.round(entry.main.temp);
      const icon = entry.weather[0].icon;
      const desc = entry.weather[0].main;

      const card = document.createElement("div");
      card.className = "forecast-card";
      card.innerHTML = `
        <div>${day}</div>
        <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${desc}">
        <div>${temp}°C</div>
        <div class="small">${desc}</div>
      `;
      forecastDiv.appendChild(card);
    });
  }

  function formatTime(unix, tz) {
    const date = new Date((unix + tz) * 1000);
    return date.toUTCString().slice(17, 22);
  }

  function showError(msg) {
    errorDiv.textContent = msg;
    errorDiv.style.display = "block";
    loadingDiv.style.display = "none";
    weatherInfo.style.display = "none";
  }

  function hideError() {
    errorDiv.style.display = "none";
  }

  function showLoading() {
    loadingDiv.style.display = "block";
    weatherInfo.style.display = "none";
    hideError();
  }
});
