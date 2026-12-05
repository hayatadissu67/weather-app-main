const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");
const weatherIcon = document.getElementById("weatherIcon");
const currentTemp = document.getElementById("currentTemp");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const precipitation = document.getElementById("precipitation");

const dailyForecast = document.getElementById("dailyForecast");
const hourlyDay = document.getElementById("hourlyDay");
const hourlyForecast = document.getElementById("hourlyForecast");

const unitsBtn = document.getElementById("unitsBtn");
const unitsMenu = document.getElementById("unitsMenu");

if (!(searchInput instanceof HTMLInputElement)) {
  throw new Error("Search input not found!");
}

if (!(searchBtn instanceof HTMLButtonElement)) {
  throw new Error("Search button not found!");
}

if (!(hourlyDay instanceof HTMLButtonElement)) {
  throw new Error("Hourly day button not found!");
}

if (!(weatherIcon instanceof HTMLImageElement)) {
  throw new Error("Weather icon not found!");
}

if (
  !cityName ||
  !currentDate ||
  !currentTemp ||
  !feelsLike ||
  !humidity ||
  !wind ||
  !precipitation ||
  !dailyForecast ||
  !hourlyForecast ||
  !unitsBtn ||
  !unitsMenu
) {
  throw new Error("Some dashboard elements are missing!");
}

console.log("All dashboard elements connected successfully!");

interface WeatherData {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    precipitation: number;
    weather_code: number;
  };

  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };

  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
  };
}

function isWeatherData(data: unknown): data is WeatherData {
  if (
    typeof data !== "object" ||
    data === null ||
    !("current" in data) ||
    !("daily" in data)
  ) {
    return false;
  }

  const current = data.current;
  const daily = data.daily;

  if (
    typeof current !== "object" ||
    current === null ||
    typeof daily !== "object" ||
    daily === null
  ) {
    return false;
  }

  return (
    "temperature_2m" in current &&
    typeof current.temperature_2m === "number" &&
    "apparent_temperature" in current &&
    typeof current.apparent_temperature === "number" &&
    "relative_humidity_2m" in current &&
    typeof current.relative_humidity_2m === "number" &&
    "wind_speed_10m" in current &&
    typeof current.wind_speed_10m === "number" &&
    "precipitation" in current &&
    typeof current.precipitation === "number" &&
    "weather_code" in current &&
    typeof current.weather_code === "number" &&
    "time" in daily &&
    Array.isArray(daily.time) &&
    daily.time.every((item) => typeof item === "string") &&
    "weather_code" in daily &&
    Array.isArray(daily.weather_code) &&
    daily.weather_code.every((item) => typeof item === "number") &&
    "temperature_2m_max" in daily &&
    Array.isArray(daily.temperature_2m_max) &&
    daily.temperature_2m_max.every((item) => typeof item === "number") &&
    "temperature_2m_min" in daily &&
    Array.isArray(daily.temperature_2m_min) &&
    daily.temperature_2m_min.every((item) => typeof item === "number")
  );
}

function getWeatherIcon(code: number): string {
  if (code === 0) {
    return "./assets/images/icon-sunny.webp";
  }

  if (code === 1 || code === 2) {
    return "./assets/images/icon-partly-cloudy.webp";
  }

  if (code === 3) {
    return "./assets/images/icon-overcast.webp";
  }

  if (code === 45 || code === 48) {
    return "./assets/images/icon-fog.webp";
  }

  if (code >= 51 && code <= 57) {
    return "./assets/images/icon-drizzle.webp";
  }

  if (code >= 61 && code <= 67) {
    return "./assets/images/icon-rain.webp";
  }

  if (code >= 71 && code <= 77) {
    return "./assets/images/icon-snow.webp";
  }

  if (code >= 80 && code <= 82) {
    return "./assets/images/icon-rain.webp";
  }

  if (code === 85 || code === 86) {
    return "./assets/images/icon-snow.webp";
  }

  if (code >= 95 && code <= 99) {
    return "./assets/images/icon-storm.webp";
  }

  return "./assets/images/icon-sunny.webp";
}

function renderDailyForecast(data: WeatherData): void {
  if (!dailyForecast) return;

  dailyForecast.innerHTML = "";

  data.daily.time.forEach((date, index) => {
    const weatherCode = data.daily.weather_code[index];
    const maxTemperature = data.daily.temperature_2m_max[index];
    const minTemperature = data.daily.temperature_2m_min[index];

    if (
      typeof weatherCode !== "number" ||
      typeof maxTemperature !== "number" ||
      typeof minTemperature !== "number"
    ) {
      return;
    }

    const dayName = new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "short",
    });

    const icon = getWeatherIcon(weatherCode);
    const maxTemp = Math.round(maxTemperature);
    const minTemp = Math.round(minTemperature);

    const card = document.createElement("div");

    card.className =
      "bg-[hsl(243,23%,24%)] border border-white/10 rounded-xl p-3 flex flex-col items-center gap-3";

    card.innerHTML = `
            <p class="text-sm">${dayName}</p>

            <img
                src="${icon}"
                class="w-8 h-8 object-contain"
                alt="Weather condition"
            >

            <div class="flex justify-between w-full text-xs">
                <span>${maxTemp}°</span>
                <span class="text-gray-400">${minTemp}°</span>
            </div>
        `;

    dailyForecast.appendChild(card);
  });
}

async function getWeather(
  latitude: number,
  longitude: number,
  city: string,
  country: string,
): Promise<void> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Failed to fetch weather data.");
    }

    const data: unknown = await response.json();

    if (!isWeatherData(data)) {
      throw new Error("Invalid weather data received.");
    }

    renderDailyForecast(data);

    console.log("Seven-day forecast:", data.daily);

    if (
      !cityName ||
      !currentDate ||
      !currentTemp ||
      !feelsLike ||
      !humidity ||
      !wind ||
      !precipitation ||
      !(weatherIcon instanceof HTMLImageElement)
    ) {
      throw new Error("Weather elements not found!");
    }

    cityName.textContent = `${city}, ${country}`;

    currentTemp.textContent = `${Math.round(data.current.temperature_2m)}°`;

    weatherIcon.src = getWeatherIcon(data.current.weather_code);
    weatherIcon.alt = "Current weather condition";

    feelsLike.textContent = `${Math.round(data.current.apparent_temperature)}°`;
    humidity.textContent = `${data.current.relative_humidity_2m}%`;
    wind.textContent = `${data.current.wind_speed_10m} km/h`;
    precipitation.textContent = `${data.current.precipitation} mm`;

    currentDate.textContent = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    console.log("Weather dashboard updated!");
  } catch (error) {
    console.error("Weather error:", error);
  }
}

async function searchCity(): Promise<void> {
  if (!(searchInput instanceof HTMLInputElement)) {
    return;
  }

  const city = searchInput.value.trim();

  if (city === "") {
    console.log("Please enter a city name.");
    return;
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Failed to search for city.");
    }

    const data: unknown = await response.json();

    if (
      typeof data === "object" &&
      data !== null &&
      "results" in data &&
      Array.isArray(data.results)
    ) {
      const firstResult: unknown = data.results[0];

      if (
        typeof firstResult === "object" &&
        firstResult !== null &&
        "latitude" in firstResult &&
        "longitude" in firstResult &&
        "name" in firstResult &&
        "country" in firstResult &&
        typeof firstResult.latitude === "number" &&
        typeof firstResult.longitude === "number" &&
        typeof firstResult.name === "string" &&
        typeof firstResult.country === "string"
      ) {
        console.log("City:", firstResult.name);
        console.log("Country:", firstResult.country);

        await getWeather(
          firstResult.latitude,
          firstResult.longitude,
          firstResult.name,
          firstResult.country,
        );
      } else {
        console.log("City not found.");
      }
    } else {
      console.log("City not found.");
    }
  } catch (error) {
    console.error("Search error:", error);
  }
}

searchBtn.addEventListener("click", searchCity);

searchInput.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "Enter") {
    searchCity();
  }
});
