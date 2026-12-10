export type StudyRegion = {
  slug: string;
  name: string;
  eyebrow: string;
  intro: string[];
  photo: string;
  photoAlt: string;
};

export const studyRegions: StudyRegion[] = [
  {
    slug: "tamil-nadu",
    name: "Tamil Nadu",
    eyebrow: "Study in India · Region 01",
    intro: [
      "Explore MBBS, BDS and engineering options in Tamil Nadu. [VERIFY]",
      "The college directory will use approved source records. [VERIFY]",
      "Admission routes and eligibility vary by course and institution. [VERIFY]",
    ],
    photo: "/images/campus-placeholder.webp",
    photoAlt: "REPLACE: approved campus photograph in Tamil Nadu",
  },
  {
    slug: "puducherry",
    name: "Puducherry",
    eyebrow: "Study in India · Region 02",
    intro: [
      "Explore medical, dental and engineering study options in Puducherry. [VERIFY]",
      "College names and category details will follow the approved source records. [VERIFY]",
      "Confirm current admission steps with the relevant institution. [VERIFY]",
    ],
    photo: "/images/library-placeholder.webp",
    photoAlt: "REPLACE: approved campus photograph in Puducherry",
  },
  {
    slug: "karnataka-bengaluru",
    name: "Bengaluru",
    eyebrow: "Karnataka · Region 03",
    intro: [
      "Compare study options in Bengaluru, Karnataka. [VERIFY]",
      "The college directory will be populated from approved source records. [VERIFY]",
      "Course requirements and admission routes vary by institution. [VERIFY]",
    ],
    photo: "/images/campus-placeholder.webp",
    photoAlt: "REPLACE: approved campus photograph in Bengaluru",
  },
];

export const southIndiaReasons = [
  { title: "Compare study destinations", text: "Review college options in Tamil Nadu, Puducherry and Bengaluru." },
  { title: "Explore course pathways", text: "Browse MBBS, BDS and engineering information in one place." },
  { title: "Check details before applying", text: "Confirm course, eligibility and admission information with official sources." },
];
