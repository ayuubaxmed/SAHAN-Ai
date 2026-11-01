export interface Preset {
  id: string;
  name: string;
  desc: string;
  emoji: string;
  from: string;
  to: string;
  instructions: string;
}

export const PRESETS: Preset[] = [
  { id: "fullstack", name: "Full-stack App", desc: "Next.js, API, database", emoji: "🧩", from: "#3b82f6", to: "#1e3a8a", instructions: "Help me build a full-stack web app step by step. Prefer Next.js, TypeScript and Supabase. Give complete, clean files and explain the folder structure." },
  { id: "website", name: "Website / Landing", desc: "Naqshad casri ah", emoji: "🌐", from: "#14b8a6", to: "#134e4a", instructions: "Help me design and build modern, responsive websites and landing pages with clean HTML, CSS or Tailwind and good UX." },
  { id: "mobile", name: "Mobile App", desc: "Android iyo iOS", emoji: "📱", from: "#8b5cf6", to: "#4c1d95", instructions: "Help me build mobile apps (React Native, Flutter or PWA). Keep the code simple and explain how to run it on a phone." },
  { id: "data", name: "Data Analysis", desc: "Python, pandas, charts", emoji: "📊", from: "#f97316", to: "#7c2d12", instructions: "Help me analyze data with Python and pandas. Explain results clearly and suggest charts." },
  { id: "writing", name: "Qoris & Blog", desc: "Maqaallo iyo qoraallo", emoji: "✍️", from: "#ec4899", to: "#831843", instructions: "Help me write and edit articles, posts and documents with a clear, natural style." },
  { id: "study", name: "Barasho", desc: "Sharaxaad iyo layliyo", emoji: "🎓", from: "#22c55e", to: "#14532d", instructions: "Act as a patient tutor. Explain simply, give examples, then quiz me with short practice questions." },
  { id: "business", name: "Qorshe Ganacsi", desc: "Fikrad ilaa guul", emoji: "💼", from: "#eab308", to: "#713f12", instructions: "Help me plan a business: idea validation, budget, marketing and a step-by-step action plan." },
];
