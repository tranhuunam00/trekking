import type { WeatherKind } from "@/lib/weather";

export function WeatherIcon({ kind, className = "h-6 w-6" }: { kind: WeatherKind; className?: string }) {
  switch (kind) {
    case "sun":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" fill="#ffb71b" />
          <path d="M12 2.5v2.2M12 19.3v2.2M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.7 19.3l1.6-1.6M17.7 6.3l1.6-1.6" stroke="#ffb71b" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case "partly-cloudy":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="9.5" cy="9" r="3.5" fill="#ffb71b" />
          <path d="M9.5 3v1.5M4.5 9H3M5.8 5.3l1 1M13.2 5.3l-1 1" stroke="#ffb71b" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8.5 19h8.2a3.3 3.3 0 0 0 .5-6.56 4.6 4.6 0 0 0-8.88-1.14A3.8 3.8 0 0 0 8.5 19Z" fill="#cbd8d3" stroke="#7c968d" strokeWidth="1.2" />
        </svg>
      );
    case "cloudy":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7.5 18.5h9.2a3.8 3.8 0 0 0 .55-7.55 5.2 5.2 0 0 0-10.05-1.2A4.3 4.3 0 0 0 7.5 18.5Z" fill="#b9c8c2" stroke="#6d857d" strokeWidth="1.3" />
        </svg>
      );
    case "fog":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7 13.5h10a3 3 0 0 0 .4-5.97 4.4 4.4 0 0 0-8.46-.98A3.5 3.5 0 0 0 7 13.5Z" fill="#c7d5d0" />
          <path d="M4.5 16.5h15M6.5 19.5h11" stroke="#7c968d" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "drizzle":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7.5 14.5h9a3.2 3.2 0 0 0 .45-6.36 4.6 4.6 0 0 0-8.9-1.08A3.7 3.7 0 0 0 7.5 14.5Z" fill="#b5c6c0" stroke="#6d857d" strokeWidth="1.2" />
          <path d="M9 17.5l-.8 2M13 17.5l-.8 2M17 17.5l-.8 2" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "rain":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7.2 14h9.4a3.2 3.2 0 0 0 .45-6.36 4.6 4.6 0 0 0-8.9-1.08A3.7 3.7 0 0 0 7.2 14Z" fill="#9fb5ae" stroke="#536b63" strokeWidth="1.2" />
          <path d="M8.5 16.5l-1.3 3.5M12.5 16.5l-1.3 3.5M16.5 16.5l-1.3 3.5" stroke="#2563eb" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case "storm":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7.2 13.5h9.4a3.2 3.2 0 0 0 .45-6.36 4.6 4.6 0 0 0-8.9-1.08A3.7 3.7 0 0 0 7.2 13.5Z" fill="#7c928b" stroke="#3f544d" strokeWidth="1.2" />
          <path d="M12.8 14l-2.6 4.2h2.3l-1.3 3.6 4.2-5h-2.4l1.3-2.8Z" fill="#ffb71b" />
        </svg>
      );
    case "snow":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7.2 14h9.4a3.2 3.2 0 0 0 .45-6.36 4.6 4.6 0 0 0-8.9-1.08A3.7 3.7 0 0 0 7.2 14Z" fill="#cbd8d3" />
          <circle cx="9" cy="17.5" r="1.2" fill="#60a5fa" />
          <circle cx="13" cy="19.2" r="1.2" fill="#60a5fa" />
          <circle cx="16.5" cy="17.5" r="1.2" fill="#60a5fa" />
        </svg>
      );
  }
}
