const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherContent = document.getElementById("weatherContent");

const weatherCodes = {
    0: ["Clear sky", "☀️"],
    1: ["Mainly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"],
    48: ["Fog", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy drizzle", "🌧️"],
    61: ["Light rain", "🌦️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    71: ["Light snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy snow", "❄️"],
    80: ["Rain showers", "🌧️"],
    81: ["Rain showers", "🌧️"],
    82: ["Heavy showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm", "⛈️"],
    99: ["Thunderstorm", "⛈️"]
};

async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        showMessage("Please enter a city name.");
        return;
    }

    try {
        searchBtn.disabled = true;
        searchBtn.textContent = "Loading...";
        message.textContent = "Loading weather data...";
        weatherContent.classList.add("hidden");

        // Find city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city.");
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get current weather and five-day forecast
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const data = await weatherResponse.json();

        displayWeather(location, data);

        message.textContent = "";
        weatherContent.classList.remove("hidden");

    } catch (error) {
        showMessage(error.message || "Something went wrong. Please try again.");
    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

function displayWeather(location, data) {
    const current = data.current;
    const daily = data.daily;

    document.getElementById("cityName").textContent =
        `${location.name}, ${location.country}`;

    document.getElementById("date").textContent =
        new Date(current.time).toLocaleString();

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    const condition = weatherCodes[current.weather_code] || ["Unknown", "🌡️"];

    document.getElementById("description").textContent = condition[0];
    document.getElementById("weatherIcon").textContent = condition[1];

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("pressure").textContent =
        `${Math.round(current.surface_pressure)} hPa`;

    displayForecast(daily);
}

function displayForecast(daily) {
    const forecastList = document.getElementById("forecastList");
    forecastList.innerHTML = "";

    daily.time.forEach((date, index) => {
        const condition = weatherCodes[daily.weather_code[index]]
            || ["Unknown", "🌡️"];

        const day = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", { weekday: "short" });

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayTitle = document.createElement("h4");
        dayTitle.textContent = day;

        const icon = document.createElement("div");
        icon.className = "icon";
        icon.textContent = condition[1];

        const description = document.createElement("p");
        description.textContent = condition[0];

        const temperature = document.createElement("strong");
        temperature.textContent =
            `${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°`;

        card.append(dayTitle, icon, description, temperature);
        forecastList.appendChild(card);
    });
}

function showMessage(text) {
    message.textContent = text;
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});