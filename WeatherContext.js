import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { WeatherService } from "../services/weatherService";

const WeatherContext = createContext();

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error("useWeather must be used within a WeatherProvider");
  }
  return context;
};

export const WeatherProvider = ({ children }) => {
  const [weather, setWeather] = useState({
    temperature: 31,
    condition: "clear",
    description: "Clear sky",
    icon: "☀️",
    location: "Bangkok",
    humidity: 65,
    windSpeed: 3.5,
  });

  const [aqi, setAqi] = useState({
    value: 45,
    pm25: 12.3,
    level: "Good",
    color: "#10B981",
    description: "Air quality is satisfactory",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isNight, setIsNight] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch weather data
  const fetchWeatherData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current Thailand time and check if it's night
      const nightTime = WeatherService.isNightTime();
      setIsNight(nightTime);

      // Fetch weather and AQI data
      const [weatherData, aqiData] = await Promise.all([
        WeatherService.getCurrentWeather(),
        WeatherService.getAQI(),
      ]);

      // Update weather with appropriate icon
      const weatherWithIcon = {
        ...weatherData,
        icon: WeatherService.getWeatherIcon(weatherData.condition, nightTime),
      };

      setWeather(weatherWithIcon);
      setAqi({
        value: aqiData.aqi,
        pm25: aqiData.pm25,
        level: aqiData.level,
        color: aqiData.color,
        description: aqiData.description,
      });

      setLastUpdated(new Date());
      console.log("✅ Weather data updated successfully");
    } catch (err) {
      console.error("Error fetching weather data:", err);
      setError(err.message);

      // Use fallback data from WeatherService
      const fallbackWeather = WeatherService.getFallbackWeatherData();
      const fallbackAQI = WeatherService.getFallbackAQIData();

      setWeather({
        ...fallbackWeather,
        icon: WeatherService.getWeatherIcon(
          fallbackWeather.condition,
          WeatherService.isNightTime(),
        ),
      });
      setAqi(fallbackAQI);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch and set up interval for updates
  useEffect(() => {
    fetchWeatherData();

    // Update weather data every 10 minutes
    const interval = setInterval(fetchWeatherData, 10 * 60 * 1000);

    // Update day/night status every minute
    const dayNightInterval = setInterval(() => {
      const nightTime = WeatherService.isNightTime();
      setIsNight(nightTime);
    }, 60 * 1000);

    return () => {
      clearInterval(interval);
      clearInterval(dayNightInterval);
    };
  }, [fetchWeatherData]);

  const value = {
    weather,
    aqi,
    loading,
    error,
    isNight,
    lastUpdated,
    refresh: fetchWeatherData,
    getThailandTime: () => WeatherService.getThailandTime(),
  };

  return (
    <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>
  );
};
