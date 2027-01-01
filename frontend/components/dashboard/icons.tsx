import type { IconName } from "@/lib/dashboard-nav";

const PATHS: Record<IconName, string> = {
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  building: "M5 21V4l7-2 7 2v17M9 21v-4h6v4M9 8h.01M15 8h.01M9 12h.01M15 12h.01",
  file: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  scale: "M12 3v18M6 7h12M6 7l-3 7a3 3 0 006 0zM18 7l-3 7a3 3 0 006 0z",
  bank: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18",
  chat: "M4 5h16v11H9l-5 4z",
  bell: "M6 16v-5a6 6 0 1112 0v5l2 2H4zM10 21h4",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  inbox: "M4 13l2-8h12l2 8v6H4zM4 13h5l1 3h4l1-3h5",
  check: "M12 21a9 9 0 100-18 9 9 0 000 18zM8 12l3 3 5-6",
  award: "M12 14a6 6 0 100-12 6 6 0 000 12zM8.5 13L7 22l5-3 5 3-1.5-9",
  store: "M3 9l2-5h14l2 5M3 9v11h18V9M3 9h18M9 20v-6h6v6",
  gantt: "M4 6h9M8 12h12M6 18h9",
  team: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 11a3 3 0 100-6M21 20a6 6 0 00-4-5.6",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  tasks: "M9 4h6v3H9zM7 5H5v16h14V5h-2M9 13l2 2 4-4",
  sync: "M4 12a8 8 0 0113-6l3 3M20 4v5h-5M20 12a8 8 0 01-13 6l-3-3M4 20v-5h5",
  gavel: "M14 4l6 6-3 3-6-6zM11 7l-7 7 3 3 7-7M3 21h10",
  star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
  ledger: "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  menu: "M4 7h16M4 12h16M4 17h16",
  x: "M6 6l12 12M18 6L6 18",
  camera: "M4 8h3l2-3h6l2 3h3v12H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
  mic: "M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3zM6 11a6 6 0 0012 0M12 17v4",
  pin: "M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z",
  plus: "M12 5v14M5 12h14",
  wifi: "M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01",
  wifioff: "M3 3l18 18M2 9a15 15 0 015-3M10 5.2A15 15 0 0122 9M5 12.5a10 10 0 014-2.6M14 10a10 10 0 015 2.5M8.5 16a5 5 0 013-1.3M12 19.5h.01",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 118 0v4",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
};

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
