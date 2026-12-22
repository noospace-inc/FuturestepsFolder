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
      "Explore MBBS, BDS, and Engineering colleges across Chennai, Coimbatore, Salem, Trichy, and Madurai.",
      "Compare Government, Private, and Deemed institutions through TN Medical Selection, TNEA, and MCC counselling.",
      "Review eligibility, cut-offs, and fee categories before finalising your choice list.",
    ],
    photo: "/images/destinations/tamil-nadu.jpg",
    photoAlt: "Meenakshi Amman Temple, Madurai — Tamil Nadu",
  },
  {
    slug: "puducherry",
    name: "Puducherry",
    eyebrow: "Study in India · Region 02",
    intro: [
      "Explore central, government, and private medical colleges in Puducherry and Karaikal.",
      "Admissions are routed through CENTAC Puducherry and MCC All India counselling based on NEET UG merit.",
      "Compare campus facilities, clinical exposure, and fee structures before applying.",
    ],
    photo: "/images/destinations/puducherry.jpg",
    photoAlt: "Matrimandir, Auroville — Puducherry",
  },
  {
    slug: "karnataka-bengaluru",
    name: "Bengaluru",
    eyebrow: "Karnataka · Region 03",
    intro: [
      "Compare leading MBBS and Engineering colleges across Bengaluru and Mysuru.",
      "Admissions are conducted through KEA (KCET / NEET), COMEDK UGET, MCC, and university counselling.",
      "Evaluate specialisations, accreditation, and placement ecosystems with guided support.",
    ],
    photo: "/images/destinations/bengaluru.jpg",
    photoAlt: "Vidhana Soudha, Bengaluru — Karnataka",
  },
];

export const southIndiaReasons = [
  { title: "Compare study destinations", text: "Review college options in Tamil Nadu, Puducherry, and Bengaluru." },
  { title: "Explore course pathways", text: "Browse MBBS, BDS, and engineering information in one place." },
  { title: "Check details before applying", text: "Confirm course, eligibility, and admission information with official counselling authorities." },
];
