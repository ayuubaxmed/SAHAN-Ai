export interface Template {
  title: string;
  hint: string;
  prompt: string;
  art: "fullstack" | "images" | "data" | "search";
  soon?: boolean;
}

export const TEMPLATES: Template[] = [
  { title: "Full-stack Projects", hint: "Next.js, Supabase, API", prompt: "Waxaan rabaa inaan dhiso project full-stack ah. Mawduuca: ", art: "fullstack" },
  { title: "Sawirro", hint: "Prompts iyo fikrado", prompt: "Ii qor prompt sawir oo xirfad leh oo ku saabsan: ", art: "images" },
  { title: "Data Science", hint: "Python, pandas, falanqayn", prompt: "Waxaan rabaa caawimaad data science (Python/pandas). Mawduuca: ", art: "data" },
  { title: "Web Search", hint: "Raadinta wararka", prompt: "", art: "search", soon: true },
];
