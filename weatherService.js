import axios from "axios";

// OpenWeatherMap API configuration
// For demo purposes, using a demo key. In production, replace with your own API key
const WEATHER_API_KEY = "demo_key_please_replace"; // Replace with your API key from openweathermap.org
const WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";
const AQI_BASE_URL = "https://api.openweathermap.org/data/2.5/air_pollution";

// Default Thailand coordinates (Bangkok)
const DEFAULT_THAILAND_COORDS = {
  lat: 13.7563,
  lon: 100.5018,
};

// Thailand timezone
const THAILAND_TIMEZONE = "Asia/Bangkok";

export class WeatherService {
  /**
   * Get current weather data for Thailand
   */
  static async getCurrentWeather(
    lat = DEFAULT_THAILAND_COORDS.lat,
    lon = DEFAULT_THAILAND_COORDS.lon,
  ) {
    // If API key is not set, return fallback data
    if (
      !WEATHER_API_KEY ||
      WEATHER_API_KEY.includes("demo_key") ||
      WEATHER_API_KEY.includes("YOUR_")
    ) {
      console.log("Using fallback weather data - please set a real API key");
      return this.getFallbackWeatherData();
    }

    try {
      const response = await axios.get(`${WEATHER_BASE_URL}/weather`, {
        params: {
          lat,
          lon,
          appid: WEATHER_API_KEY,
          units: "metric", // For Celsius
        },
        timeout: 10000, // 10 second timeout
      });

      const weather = response.data;
      return {
        temperature: Math.round(weather.main.temp),
        condition: weather.weather[0].main.toLowerCase(),
        description: weather.weather[0].description,
        humidity: weather.main.humidity,
        windSpeed: weather.wind.speed,
        icon: weather.weather[0].icon,
        location: weather.name,
      };
    } catch (error) {
      console.error(
        "Error fetching weather data:",
        error.response?.status || error.message,
      );
      // Return fallback data instead of throwing
      return this.getFallbackWeatherData();
    }
  }

  /**
   * Get Air Quality Index (AQI) data for Thailand
   */
  static async getAQI(
    lat = DEFAULT_THAILAND_COORDS.lat,
    lon = DEFAULT_THAILAND_COORDS.lon,
  ) {
    // If API key is not set, return fallback data
    if (
      !WEATHER_API_KEY ||
      WEATHER_API_KEY.includes("demo_key") ||
      WEATHER_API_KEY.includes("YOUR_")
    ) {
      console.log("Using fallback AQI data - please set a real API key");
      return this.getFallbackAQIData();
    }

    try {
      const response = await axios.get(AQI_BASE_URL, {
        params: {
          lat,
          lon,
          appid: WEATHER_API_KEY,
        },
        timeout: 10000, // 10 second timeout
      });

      const aqiData = response.data.list[0];
      const aqiValue = aqiData.main.aqi;
      const pm25 = aqiData.components.pm2_5;

      // Convert OpenWeatherMap AQI scale (1-5) to US AQI scale (0-500)
      const usAqiValue = this.convertToUSAQI(aqiValue, pm25);
      const aqiLevel = this.getAQILevel(usAqiValue);

      return {
        aqi: usAqiValue,
        pm25: Math.round(pm25 * 10) / 10, // Round to 1 decimal place
        level: aqiLevel.level,
        color: aqiLevel.color,
        description: aqiLevel.description,
      };
    } catch (error) {
      console.error(
        "Error fetching AQI data:",
        error.response?.status || error.message,
      );
      // Return fallback data instead of throwing
      return this.getFallbackAQIData();
    }
  }

  /**
   * Get fallback weather data when API is unavailable
   */
  static getFallbackWeatherData() {
    const isNight = this.isNightTime();
    return {
      temperature: 31,
      condition: "clear",
      description: "Clear sky",
      humidity: 65,
      windSpeed: 3.5,
      icon: this.getWeatherIcon("clear", isNight),
      location: "Bangkok",
    };
  }

  /**
   * Get fallback AQI data when API is unavailable
   */
  static getFallbackAQIData() {
    return {
      aqi: 45,
      pm25: 12.3,
      level: "Good",
      color: "#10B981",
      description: "Air quality is satisfactory",
    };
  }

  /**
   * Convert OpenWeatherMap AQI to US AQI scale
   */
  static convertToUSAQI(owmAqi, pm25) {
    // Simple conversion - in production, use proper EPA breakpoints
    const pm25Breakpoints = [
      { cLow: 0, cHigh: 12, iLow: 0, iHigh: 50 },
      { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
      { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
      { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
      { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
      { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 },
    ];

    for (const breakpoint of pm25Breakpoints) {
      if (pm25 >= breakpoint.cLow && pm25 <= breakpoint.cHigh) {
        const aqi =
          ((breakpoint.iHigh - breakpoint.iLow) /
            (breakpoint.cHigh - breakpoint.cLow)) *
            (pm25 - breakpoint.cLow) +
          breakpoint.iLow;
        return Math.round(aqi);
      }
    }

    return owmAqi * 100; // Fallback
  }

  /**
   * Get AQI level based on US AQI value
   */
  static getAQILevel(aqiValue) {
    if (aqiValue <= 50) {
      return {
        level: "Good",
        color: "#10B981",
        description: "Air quality is satisfactory",
      };
    } else if (aqiValue <= 100) {
      return {
        level: "Moderate",
        color: "#F59E0B",
        description: "Air quality is acceptable",
      };
    } else if (aqiValue <= 150) {
      return {
        level: "Unhealthy for Sensitive",
        color: "#FB923C",
        description: "Sensitive groups may experience health effects",
      };
    } else if (aqiValue <= 200) {
      return {
        level: "Unhealthy",
        color: "#EF4444",
        description: "Everyone may experience health effects",
      };
    } else if (aqiValue <= 300) {
      return {
        level: "Very Unhealthy",
        color: "#A855F7",
        description: "Health warnings of emergency conditions",
      };
    } else {
      return {
        level: "Hazardous",
        color: "#991B1B",
        description: "Emergency conditions",
      };
    }
  }

  /**
   * Get current time in Thailand timezone
   */
  static getThailandTime() {
    return new Date().toLocaleString("en-US", {
      timeZone: THAILAND_TIMEZONE,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  /**
   * Check if it's night time in Thailand (after 18:30)
   */
  static isNightTime() {
    const thailandTime = new Date().toLocaleString("en-US", {
      timeZone: THAILAND_TIMEZONE,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });

    const [hour, minute] = thailandTime.split(":").map(Number);
    const timeInMinutes = hour * 60 + minute;
    const nightTimeStart = 18 * 60 + 30; // 18:30

    return timeInMinutes >= nightTimeStart || timeInMinutes < 6 * 60; // After 18:30 or before 6:00
  }

  /**
   * Get weather icon based on condition and time
   */
  static getWeatherIcon(condition, isNight) {
    const iconMap = {
      clear: isNight ? "🌙" : "☀️",
      clouds: "☁️",
      rain: "🌧️",
      drizzle: "🌦️",
      thunderstorm: "⛈️",
      snow: "❄️",
      mist: "🌫️",
      fog: "🌫️",
      haze: "🌫️",
      dust: "🌫️",
      sand: "🌫️",
      ash: "🌋",
      squall: "💨",
      tornado: "🌪️",
    };

    return iconMap[condition] || "🌤️";
  }

  /**
   * Get weather animation type based on condition
   */
  static getWeatherAnimation(condition) {
    if (condition.includes("rain") || condition.includes("drizzle")) {
      return "rain";
    } else if (condition.includes("thunderstorm")) {
      return "storm";
    } else if (condition.includes("clear")) {
      return "sun";
    } else if (condition.includes("cloud")) {
      return "clouds";
    }
    return "default";
  }
}
