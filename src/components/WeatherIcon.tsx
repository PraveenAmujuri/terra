import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import type { WeatherCategory } from '../features/weather/weatherTypes';

interface WeatherIconProps {
  category: WeatherCategory;
  isDay?: boolean;
  size?: number;
  className?: string;
}

export function WeatherIcon({
  category,
  isDay = true,
  size = 18,
  className = '',
}: WeatherIconProps) {
  switch (category) {
    case 'clear':
      return isDay ? (
        <Sun size={size} strokeWidth={1.75} className={className} aria-hidden="true" />
      ) : (
        <Moon size={size} strokeWidth={1.75} className={className} aria-hidden="true" />
      );
    case 'partly-cloudy':
      return isDay ? (
        <CloudSun size={size} strokeWidth={1.75} className={className} aria-hidden="true" />
      ) : (
        <CloudMoon size={size} strokeWidth={1.75} className={className} aria-hidden="true" />
      );
    case 'overcast':
      return <Cloud size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
    case 'fog':
      return <CloudFog size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
    case 'rain':
    case 'heavy-rain':
      return <CloudRain size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
  }
}
