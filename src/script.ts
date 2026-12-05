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
const hourlyDayMenu = document.getElementById("hourlyDayMenu");
let latestWeatherData: WeatherData | null = null;

let selectedDate = "";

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
    time: string;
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

interface UnitSettings {
  temperature: "celsius" | "fahrenheit";
  wind: "kmh" | "mph";
  precipitation: "mm" | "inches";
}

let units: UnitSettings = {
  temperature: "celsius",
  wind: "kmh",
  precipitation: "mm",
};

function formatTemperature(value: number): string {
  if (units.temperature === "fahrenheit") {
    return `${Math.round((value * 9) / 5 + 32)}°F`;
  }

  return `${Math.round(value)}°C`;
}

function formatWind(value: number): string {
  if (units.wind === "mph") {
    return `${(value * 0.621371).toFixed(1)} mph`;
  }

  return `${value} km/h`;
}

function formatPrecipitation(value: number): string {
  if (units.precipitation === "inches") {
    return `${(value / 25.4).toFixed(2)} in`;
  }

  return `${value} mm`;
}

function updateUnitsLabel(): void {
  if (!unitsMenu) return;

  const label = unitsMenu.querySelector("#unitsSwitchBtn");

  if (!label) return;

  const isMetric =
    units.temperature === "celsius" &&
    units.wind === "kmh" &&
    units.precipitation === "mm";

  const isImperial =
    units.temperature === "fahrenheit" &&
    units.wind === "mph" &&
    units.precipitation === "inches";

  if (isMetric) {
    label.textContent = "Switch to Imperial";
  } else if (isImperial) {
    label.textContent = "Switch to Metric";
  } else {
    label.textContent = "Switch to Metric";
  }
}

function updateUnitSelection(): void {
  if (!unitsMenu) return;
  const options = unitsMenu.querySelectorAll<HTMLButtonElement>(".option");

  options.forEach((option) => {
    const group = option.dataset.group;
    const value = option.dataset.value;
    const check = option.querySelector(".check");

    let isSelected = false;

    if (group === "temperature") {
      isSelected = value === units.temperature;
    } else if (group === "wind") {
      isSelected = value === units.wind;
    } else if (group === "precipitation") {
      isSelected = value === units.precipitation;
    }

    if (check) {
      check.classList.toggle("hidden", !isSelected);
    }
  });

  updateUnitsLabel();
}

function updateWeatherUnits(): void {
  if (!latestWeatherData) return;

  const data = latestWeatherData;

  if (!currentTemp || !feelsLike || !wind || !precipitation) {
    return;
  }

  currentTemp.textContent = formatTemperature(data.current.temperature_2m);

  feelsLike.textContent = formatTemperature(data.current.apparent_temperature);

  wind.textContent = formatWind(data.current.wind_speed_10m);

  precipitation.textContent = formatPrecipitation(data.current.precipitation);

  renderDailyForecast(data);

  if (selectedDate !== "") {
    renderHourlyForecast(data, selectedDate);
  }

  updateUnitSelection();
}

function isWeatherData(data: unknown): data is WeatherData {
  if (
    typeof data !== "object" ||
    data === null ||
    !("current" in data) ||
    !("daily" in data) ||
    !("hourly" in data)
  ) {
    return false;
  }

  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;

  if (
    typeof current !== "object" ||
    current === null ||
    typeof daily !== "object" ||
    daily === null ||
    typeof hourly !== "object" ||
    hourly === null
  ) {
    return false;
  }

  return (
    "time" in current &&
    typeof current.time === "string" &&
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
    daily.temperature_2m_min.every((item) => typeof item === "number") &&
    "time" in hourly &&
    Array.isArray(hourly.time) &&
    hourly.time.every((item) => typeof item === "string") &&
    "temperature_2m" in hourly &&
    Array.isArray(hourly.temperature_2m) &&
    hourly.temperature_2m.every((item) => typeof item === "number") &&
    "weather_code" in hourly &&
    Array.isArray(hourly.weather_code) &&
    hourly.weather_code.every((item) => typeof item === "number")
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
    const maxTemp = formatTemperature(maxTemperature);
    const minTemp = formatTemperature(minTemperature);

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

function renderHourlyForecast(data: WeatherData, selectedDate: string): void {
  if (!hourlyForecast) return;

  hourlyForecast.innerHTML = "";

  const hourlyItems = data.hourly.time
    .map((time, index) => ({
      time,
      temperature: data.hourly.temperature_2m[index],
      weatherCode: data.hourly.weather_code[index],
    }))
    .filter(
      (
        item,
      ): item is {
        time: string;
        temperature: number;
        weatherCode: number;
      } =>
        item.time.startsWith(selectedDate) &&
        item.temperature !== undefined &&
        item.weatherCode !== undefined &&
        (selectedDate !== data.current.time.slice(0, 10) ||
          item.time >= data.current.time),
    )
    .slice(0, 8);

  hourlyItems.forEach((item) => {
    const date = new Date(item.time);

    const time = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    });

    const icon = getWeatherIcon(item.weatherCode);

    const temperature = formatTemperature(item.temperature);

    const card = document.createElement("div");

    card.className =
      "flex items-center justify-between bg-[hsl(243,23%,28%)] border border-white/5 rounded-lg px-3 py-2.5";

    card.innerHTML = `
      <div class="flex items-center gap-3">
        <img
          src="${icon}"
          class="w-6 h-6 object-contain"
          alt="Weather condition"
        >

        <span class="text-sm">${time}</span>
      </div>

      <span class="text-sm text-gray-300">
        ${temperature}°
      </span>
    `;

    hourlyForecast.appendChild(card);
  });

  if (hourlyItems.length === 0) {
    hourlyForecast.textContent = "No hourly forecast available.";
  }
}
async function getWeather(
  latitude: number,
  longitude: number,
  city: string,
  country: string,
): Promise<void> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,weather_code&forecast_days=7&timezone=auto`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Failed to fetch weather data.");
    }

    const data: unknown = await response.json();

    if (!isWeatherData(data)) {
      throw new Error("Invalid weather data received.");
    }

    latestWeatherData = data;
    renderDailyForecast(data);

    const firstDate = data.daily.time[0];

    if (firstDate === undefined) {
      throw new Error("No forecast date available.");
    }

    selectedDate = firstDate;

    renderHourlyForecast(data, selectedDate);
    selectedDate = firstDate;

    renderHourlyDayOptions(data);

    updateHourlyDayButton("Today");

    renderHourlyForecast(data, selectedDate);

    console.log("Seven-day forecast:", data.daily);
    console.log("Hourly forecast:", data.hourly);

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

    currentTemp.textContent = formatTemperature(data.current.temperature_2m);

    feelsLike.textContent = formatTemperature(
      data.current.apparent_temperature,
    );
    humidity.textContent = `${data.current.relative_humidity_2m}%`;
    wind.textContent = formatWind(data.current.wind_speed_10m);
    precipitation.textContent = formatPrecipitation(data.current.precipitation);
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

function updateHourlyDayButton(label: string): void {
  if (!(hourlyDay instanceof HTMLButtonElement)) return;

  hourlyDay.textContent = label;

  const icon = document.createElement("img");

  icon.src = "./assets/images/icon-dropdown.svg";
  icon.alt = "Dropdown";
  icon.className = "w-3 h-3";

  hourlyDay.appendChild(icon);
}

function renderHourlyDayOptions(data: WeatherData): void {
  if (!hourlyDayMenu) return;

  hourlyDayMenu.innerHTML = "";

  data.daily.time.forEach((date, index) => {
    const day = new Date(`${date}T00:00:00`);

    const label =
      index === 0
        ? "Today"
        : day.toLocaleDateString("en-US", {
            weekday: "long",
          });

    const option = document.createElement("button");

    option.textContent = label;

    option.className =
      "block w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-white/10";

    option.addEventListener("click", () => {
      selectedDate = date;

      updateHourlyDayButton(label);

      renderHourlyForecast(data, selectedDate);

      hourlyDayMenu.classList.add("hidden");
    });

    hourlyDayMenu.appendChild(option);
  });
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

hourlyDay.addEventListener("click", () => {
  if (hourlyDayMenu) {
    hourlyDayMenu.classList.toggle("hidden");
  }
});

document.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;

  if (
    target instanceof Node &&
    !hourlyDay.contains(target) &&
    hourlyDayMenu &&
    !hourlyDayMenu.contains(target)
  ) {
    hourlyDayMenu.classList.add("hidden");
  }
});

if (unitsBtn && unitsMenu) {
  unitsBtn.addEventListener("click", () => {
    unitsMenu.classList.toggle("hidden");
  });

  const unitOptions = unitsMenu.querySelectorAll<HTMLButtonElement>(".option");

  unitOptions.forEach((option) => {
    option.addEventListener("click", () => {
      const group = option.dataset.group;
      const value = option.dataset.value;

      if (group === "temperature") {
        if (value === "celsius" || value === "fahrenheit") {
          units.temperature = value;
        }
      }

      if (group === "wind") {
        if (value === "kmh" || value === "mph") {
          units.wind = value;
        }
      }

      if (group === "precipitation") {
        if (value === "mm" || value === "inches") {
          units.precipitation = value;
        }
      }

      updateWeatherUnits();
    });
  });

  const unitsSwitchBtn = unitsMenu.querySelector("#unitsSwitchBtn");

  unitsSwitchBtn?.addEventListener("click", () => {
    const isMetric =
      units.temperature === "celsius" &&
      units.wind === "kmh" &&
      units.precipitation === "mm";

    if (isMetric) {
      units.temperature = "fahrenheit";
      units.wind = "mph";
      units.precipitation = "inches";
    } else {
      units.temperature = "celsius";
      units.wind = "kmh";
      units.precipitation = "mm";
    }

    updateWeatherUnits();
  });
}