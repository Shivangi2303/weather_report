
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");

// Convert weather codes into descriptions and icons
function getWeatherInfo(code) {

    if (code === 0)
        return ["Clear Sky", "☀️"];

    if (code === 1 || code === 2)
        return ["Mainly Clear / Partly Cloudy", "🌤️"];

    if (code === 3)
        return ["Overcast", "☁️"];

    if ([45, 48].includes(code))
        return ["Foggy", "🌫️"];

    if ([51, 53, 55, 56, 57].includes(code))
        return ["Drizzle", "🌦️"];

    if ([61, 63, 65, 66, 67].includes(code))
        return ["Rainy", "🌧️"];

    if ([71, 73, 75, 77].includes(code))
        return ["Snowy", "❄️"];

    if ([80, 81, 82].includes(code))
        return ["Rain Showers", "🌧️"];

    if ([85, 86].includes(code))
        return ["Snow Showers", "🌨️"];

    if ([95, 96, 99].includes(code))
        return ["Thunderstorm", "⛈️"];

    return ["Unknown Weather", "🌡️"];
}

// Main function to fetch weather
async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        weatherCard.style.display = "none";
        return;
    }

    message.style.color = "#333";
    message.textContent = "Loading weather information...";
    weatherCard.style.display = "none";
    searchBtn.disabled = true;

    try {

        // Step 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for the city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Get weather using coordinates
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // Step 3: Display weather information
        const weatherInfo = getWeatherInfo(current.weather_code);

        cityName.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent =
            `${current.temperature_2m}°C`;

        condition.textContent = weatherInfo[0];

        weatherIcon.textContent = weatherInfo[1];

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        wind.textContent =
            `${current.wind_speed_10m} km/h`;

        message.textContent = "";
        weatherCard.style.display = "block";

    }

    catch (error) {

        message.style.color = "red";
        message.textContent = error.message;
        weatherCard.style.display = "none";

    }

    finally {

        searchBtn.disabled = false;

    }
}

// Search button click event
searchBtn.addEventListener("click", getWeather);

// Search using Enter key
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});

// Hide weather card until a city is searched
weatherCard.style.display = "none";
