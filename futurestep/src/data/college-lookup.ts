import mbbsData from "@data/mbbs.json";
import bdsData from "@data/bds.json";
import engineeringData from "@data/engineering.json";

export type RawCollegeRecord = {
  id: string;
  name: string;
  city: string;
  state: string;
  category: string;
  counselling: string;
  type: string;
  region: string;
  zone?: string;
  photo?: string;
  logo?: string;
  info?: string[];
};

export type DetailedCollege = RawCollegeRecord & {
  programme: "MBBS" | "BDS" | "Engineering";
  courseHref: string;
  degree: string;
  duration: string;
  eligibility: string;
  recognition: string;
  entrance: string;
  overviewText: string;
  quickFactsText: string;
};

function enrichCollege(
  record: RawCollegeRecord,
  programme: DetailedCollege["programme"],
): DetailedCollege {
  const lines = record.info ?? [];
  const overviewText =
    lines.slice(0, 3).join(" ") ||
    `${record.name} offers ${programme} education in ${record.city}, ${record.state}.`;
  const quickFactsText =
    lines.slice(3, 6).join(" ") ||
    `Admissions are guided through ${record.counselling} with full Future Step counselling support.`;

  if (programme === "MBBS") {
    return {
      ...record,
      programme,
      courseHref: "/courses/medical",
      degree: "MBBS (Bachelor of Medicine & Bachelor of Surgery)",
      duration: "5.5 Years (4.5 Years Academic + 1 Year Internship)",
      eligibility: "10+2 with Physics, Chemistry, Biology / Biotechnology & NEET UG Qualified",
      recognition: "NMC (National Medical Commission)",
      entrance: "NEET UG",
      overviewText,
      quickFactsText,
    };
  }

  if (programme === "BDS") {
    return {
      ...record,
      programme,
      courseHref: "/courses/dental",
      degree: "BDS (Bachelor of Dental Surgery)",
      duration: "5 Years (4 Years Academic + 1 Year Internship)",
      eligibility: "10+2 with Physics, Chemistry, Biology / Biotechnology & NEET UG Qualified",
      recognition: "DCI (Dental Council of India)",
      entrance: "NEET UG",
      overviewText,
      quickFactsText,
    };
  }

  return {
    ...record,
    programme,
    courseHref: "/courses/engineering",
    degree: "B.E. / B.Tech (Bachelor of Engineering / Technology)",
    duration: "4 Years (8 Semesters)",
    eligibility: "10+2 with Mathematics, Physics & Chemistry / Vocational Stream",
    recognition: "AICTE / UGC Approved",
    entrance: record.region === "tamil-nadu" ? "TNEA / University Merit" : "KCET / COMEDK / University Entrance",
    overviewText,
    quickFactsText,
  };
}

export const allDetailedColleges: DetailedCollege[] = [
  ...(mbbsData.records as RawCollegeRecord[]).map((r) => enrichCollege(r, "MBBS")),
  ...(bdsData.records as RawCollegeRecord[]).map((r) => enrichCollege(r, "BDS")),
  ...(engineeringData.records as RawCollegeRecord[]).map((r) => enrichCollege(r, "Engineering")),
];

const byId = new Map(allDetailedColleges.map((c) => [c.id, c]));

export function getCollegeById(id: string): DetailedCollege | undefined {
  return byId.get(id);
}
