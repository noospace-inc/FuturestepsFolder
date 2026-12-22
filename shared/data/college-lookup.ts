import mbbsData from "@data/mbbs.json";
import bdsData from "@data/bds.json";
import engineeringData from "@data/engineering.json";
import collegesDirectory from "@data/colleges.json";
import coursesData from "@data/courses.json";

export type RawCollegeRecord = {
  id: string;
  name: string;
  city: string;
  state: string;
  category?: string;
  counselling?: string;
  type: string;
  region?: string;
  zone?: string;
  photo?: string;
  logo?: string;
  info?: string[];
  programmes?: string[];
  note?: string;
};

export type DetailedCollege = Omit<RawCollegeRecord, "category" | "counselling" | "region"> & {
  category: string;
  counselling: string;
  region: string;
  programme: string;
  courseHref: string;
  degree: string;
  duration: string;
  eligibility: string;
  recognition: string;
  entrance: string;
  fees?: string;
  feePdfUrl?: string;
  overviewText: string;
  quickFactsText: string;
};

type CourseMeta = {
  slug: string;
  name: string;
  category: string;
  duration: string;
  eligibility: string;
  entrance: string;
  summary: string;
  "sub-programmes": string[];
};

const courseBySlug = new Map((coursesData as CourseMeta[]).map((c) => [c.slug, c]));

const programmesById = new Map<string, string[]>();
const programmesByName = new Map<string, string[]>();
for (const bucket of Object.values(collegesDirectory as Record<string, { colleges?: RawCollegeRecord[] }>)) {
  for (const c of bucket.colleges ?? []) {
    if (c.programmes?.length) {
      if (c.id) programmesById.set(c.id, c.programmes);
      programmesByName.set(c.name.toLowerCase(), c.programmes);
    }
  }
}

const RECOGNITION_BY_SLUG: Record<string, string> = {
  nursing: "INC (Indian Nursing Council) & TNNMC",
  "allied-health-science": "TN Dr. M.G.R. Medical University / UGC",
  pharmacy: "PCI (Pharmacy Council of India) & AICTE",
  "arts-science": "UGC / NAAC Accredited University",
  management: "AICTE / UGC Approved",
  law: "BCI (Bar Council of India)",
  agriculture: "ICAR / TNAU Accredited",
  veterinary: "VCI (Veterinary Council of India) / TANUVAS",
  architecture: "COA (Council of Architecture)",
  aviation: "DGCA / AICTE / UGC Approved",
  marine: "DGS (Directorate General of Shipping) / IMU",
  "hotel-management": "NCHMCT / AICTE / UGC Approved",
};

const COUNSELLING_BY_SLUG: Record<string, string> = {
  nursing: "TN Medical Selection / Institutional Merit",
  "allied-health-science": "TN Allied Health / Institutional Merit",
  pharmacy: "State Pharmacy Counselling / University Merit",
  "arts-science": "10+2 Merit / University Admission",
  management: "TANCET / CAT / MAT / University Entrance",
  law: "TNDALU Merit / CLAT / University Counselling",
  agriculture: "TNAU Merit Counselling / ICAR AIEEA",
  veterinary: "TANUVAS & VCI Counselling",
  architecture: "TNEA / NATA / JoSAA Counselling",
  aviation: "AME CET / TNEA / Institutional Merit",
  marine: "IMU CET / DGS Sponsorship Counselling",
  "hotel-management": "NCHM JEE / Institutional Merit",
};

function enrichCoreCollege(
  record: RawCollegeRecord,
  programme: "MBBS" | "BDS" | "Engineering",
): DetailedCollege {
  const lines = record.info ?? [];
  const overviewText =
    lines.slice(0, 3).join(" ") ||
    `${record.name} offers ${programme} education in ${record.city}, ${record.state}.`;
  const quickFactsText =
    lines.slice(3, 6).join(" ") ||
    `Admissions are guided through ${record.counselling ?? "merit counselling"} with full Future Step counselling support.`;
  const programmes =
    record.programmes ??
    programmesById.get(record.id) ??
    programmesByName.get(record.name.toLowerCase());

  if (programme === "MBBS") {
    return {
      ...record,
      category: record.category ?? record.type,
      counselling: record.counselling ?? "TN Medical Selection / MCC",
      region: record.region ?? "tamil-nadu",
      programmes,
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
      category: record.category ?? record.type,
      counselling: record.counselling ?? "TN Medical Selection / MCC",
      region: record.region ?? "tamil-nadu",
      programmes,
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
    category: record.category ?? record.type,
    counselling: record.counselling ?? "TNEA / University Counselling",
    region: record.region ?? "tamil-nadu",
    programmes,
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

function enrichCourseBucketCollege(record: RawCollegeRecord, slug: string): DetailedCollege {
  const course = courseBySlug.get(slug);
  const programmeName = course?.name ?? slug;
  const degree = record.programmes?.join(" / ") || course?.["sub-programmes"]?.[0] || programmeName;
  const counselling = record.counselling ?? COUNSELLING_BY_SLUG[slug] ?? "State & University Merit Counselling";
  const recognition = RECOGNITION_BY_SLUG[slug] ?? "UGC / Statutory Council Approved";

  return {
    ...record,
    category: record.category ?? record.type ?? "Institution",
    counselling,
    region: record.region ?? (record.state?.toLowerCase().includes("puducherry") ? "puducherry" : "tamil-nadu"),
    programme: programmeName,
    courseHref: `/courses/${slug}`,
    degree,
    duration: course?.duration ?? "3 to 4 Years",
    eligibility: course?.eligibility ?? "10+2 pass from a recognised board",
    recognition,
    entrance: course?.entrance ?? "Merit / Entrance Counselling",
    overviewText: `${record.name} in ${record.city}, ${record.state} offers ${programmeName} programmes (${record.programmes?.join(", ") || degree}). ${record.note ? record.note + "." : ""}`,
    quickFactsText: `Admissions are guided through ${counselling} (${recognition}) with Future Step shortlisting, fee comparison, and documentation support.`,
  };
}

const extraBuckets = Object.entries(
  collegesDirectory as Record<string, { programme?: string; colleges?: RawCollegeRecord[] }>,
)
  .filter(([slug]) => slug !== "medical" && slug !== "dental" && slug !== "engineering")
  .flatMap(([slug, bucket]) => (bucket.colleges ?? []).map((c) => enrichCourseBucketCollege(c, slug)));

export const allDetailedColleges: DetailedCollege[] = [
  ...(mbbsData.records as RawCollegeRecord[]).map((r) => enrichCoreCollege(r, "MBBS")),
  ...(bdsData.records as RawCollegeRecord[]).map((r) => enrichCoreCollege(r, "BDS")),
  ...(engineeringData.records as RawCollegeRecord[]).map((r) => enrichCoreCollege(r, "Engineering")),
  ...extraBuckets,
];

const byId = new Map(allDetailedColleges.map((c) => [c.id, c]));

export function getCollegeById(id: string): DetailedCollege | undefined {
  return byId.get(id);
}
