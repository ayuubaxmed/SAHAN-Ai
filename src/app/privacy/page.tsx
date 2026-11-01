import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Qaanuunka Asturnaanta | Sahan AI" };

const sections = [
  { h: "Xogta aan ururino", p: "Email-kaaga, magacaaga, sawirka profile-ka (haddii aad Google ama GitHub ku gasho), chat-yadaada, files iyo sawirro aad gudbiso, iyo settings-kaaga." },
  { h: "Sida aan u isticmaalno", p: "Waxaan u isticmaalnaa si aan u bixino adeegga, u keydino taariikhdaada chat-ka, oo aan u habayno khibradaada (tusaale xusuusta iyo tilmaamaha gaarka ah)." },
  { h: "La wadaagidda adeeg-bixiyayaasha", p: "Fariimahaaga waxaa loo gudbiyaa adeeg-bixiyayaasha AI (Groq, Google Gemini, OpenRouter) si jawaab loo helo. Codka waxaa u shaqeeya Groq. Sawirrada AI-ga ayaa laga abuuraa adeeg dibadda ah (Pollinations). Hosting waa Vercel, database-kuna waa Supabase. Ma iibino xogtaada." },
  { h: "Kaydinta", p: "Xogtaada waxay ku kaydsan tahay Supabase. Chat-yada waad tirtiri kartaa mar kasta." },
  { h: "Xuquuqdaada", p: "Waad soo dejisan kartaa ama tirtiri kartaa xogtaada adigoo tagaya Settings, kadibna Xakamaynta xogta." },
  { h: "Cookies iyo kaydinta browser-ka", p: "Waxaan isticmaalnaa cookies iyo kaydinta browser-ka si aan u ilaalino gelitaankaaga iyo settings-kaaga." },
  { h: "Carruurta", p: "Sahan AI looma talagalin dadka ka yar 13 jir." },
  { h: "Isbeddelada", p: "Waxaan cusboonaysiin karnaa qaanuunkan. Isbeddelada waxaa lagu soo bandhigayaa boggan." },
];

export default function Page() {
  return <LegalPage title="Qaanuunka Asturnaanta" updated="1 Nov 2026" sections={sections} />;
}
