import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Shuruudaha Isticmaalka | Sahan AI" };

const sections = [
  { h: "Aqbalaadda", p: "Markaad samaysato account ama aad isticmaasho Sahan AI, waxaad ogolaatay shuruudahan. Haddii aadan ogolayn, ha isticmaalin adeegga." },
  { h: "Adeegga", p: "Sahan AI waa adeeg chat ah oo ay shaqeeyaan models AI. Jawaabaha AI-ga way khaldami karaan ama way duugoobi karaan. Ha ku tiirin go'aamo caafimaad, sharci ama maaliyadeed adigoon hubin ilo kale." },
  { h: "Account", p: "Waa inaad bixisaa macluumaad sax ah, oo aad ilaaliso password-kaaga. Account-kaaga wax kasta oo ka dhaca adiga ayaa mas'uul ka ah. Account waxay u baahan tahay xaqiijin email." },
  { h: "Isticmaal oggol", p: "Ha u isticmaalin Sahan AI wax sharci-darro ah, dhibaateyn, khiyaano, abuur malware, ama xad-gudub ku ah xuquuqda dadka kale. Ha isku dayin inaad jabiso xadadka adeegga ama amniga." },
  { h: "Nuxurkaaga", p: "Waxaad leedahay qoraalka, sawirrada iyo files-ka aad gelisay. Waxaad noo ogolaanaysaa inaan u farsamayno oo aan u gudbino adeeg-bixiyayaasha AI si aad jawaab u hesho." },
  { h: "Xaddid mas'uuliyadeed", p: "Adeegga waxaa la bixiyaa 'sida uu yahay', iyadoo aan dammaanad la bixin. Intii sharcigu ogolyahay, ma noqonno mas'uul khasaaro dami ah oo ka dhasha isticmaalka adeegga." },
  { h: "Beddelid iyo joojin", p: "Waxaan beddeli karnaa adeegga ama shuruudahan. Waxaan xidhi karnaa account haddii shuruudahan la jabiyo. Adna waad joojin kartaa isticmaalka mar kasta." },
  { h: "Tirtirka account-ka", p: "Waad tirtiri kartaa account-kaaga iyo xogtaada adigoo tagaya Settings, kadibna Xakamaynta xogta, kadibna Tirtir account-ka." },
];

export default function Page() {
  return <LegalPage title="Shuruudaha Isticmaalka" updated="1 Nov 2026" sections={sections} />;
}
