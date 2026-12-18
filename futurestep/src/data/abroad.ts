export type AbroadDestination = {
  slug: string;
  name: string;
  code: string;
  eyebrow: string;
  heroImage: string;
  heroAlt: string;
  mbbsSeats: string;
  overview: string;
  quickFacts: string;
  facts: { label: string; value: string }[];
  highlights: string[];
};

export const abroadDestinations: AbroadDestination[] = [
  {
    slug: "russia",
    name: "Russia",
    code: "RU",
    eyebrow: "MBBS in Russia · Top Destination",
    heroImage: "/abroad/russia.jpg",
    heroAlt: "Moscow Kremlin Senate at night, Russia",
    mbbsSeats: "NMC-approved English-medium MBBS seats across 25+ Russian State Medical Universities",
    overview:
      "Russia is one of the most established destinations for Indian students pursuing MBBS abroad, offering globally recognised medical degrees, English-medium programmes, and modern clinical training across leading state medical universities.",
    quickFacts:
      "Russian government medical universities maintain strong student-to-faculty ratios, well-equipped laboratories, hostel facilities with Indian mess options, and convenient flight connectivity from major Indian cities.",
    facts: [
      { label: "Course Duration", value: "6 Years (including internship)" },
      { label: "Medium of Instruction", value: "English" },
      { label: "Eligibility", value: "Class 12 PCB (50%) + NEET Qualified" },
      { label: "Recognition", value: "NMC / WHO / WDOMS Listed" },
      { label: "Main Intake", value: "September / October" },
    ],
    highlights: [
      "Subsidised tuition fees at federal and state medical universities",
      "Wide network of Indian student communities and Indian food mess",
      "Clinical rotations in multi-specialty government teaching hospitals",
      "End-to-end documentation, visa, and pre-departure support from Future Step",
    ],
  },
  {
    slug: "georgia",
    name: "Georgia",
    code: "GE",
    eyebrow: "MBBS in Georgia · Top Destination",
    heroImage: "/abroad/georgia.jpg",
    heroAlt: "Old Tbilisi, Narikala Fortress and the Bridge of Peace, Georgia",
    mbbsSeats: "Limited English-medium MBBS (MD) seats across NMC/WFME-listed universities in Tbilisi & Batumi",
    overview:
      "Georgia offers European-standard medical education with modern campuses, English-medium MD (equivalent to MBBS) programmes, and a safe, student-friendly environment in Tbilisi and Batumi.",
    quickFacts:
      "Universities in Georgia follow European Credit Transfer System (ECTS) standards, providing practical clinical exposure and structured support for international licensing exams.",
    facts: [
      { label: "Course Duration", value: "6 Years (MD Programme)" },
      { label: "Medium of Instruction", value: "English" },
      { label: "Eligibility", value: "Class 12 PCB (50%) + NEET Qualified" },
      { label: "Recognition", value: "NMC / WHO / ECFMG / WFME" },
      { label: "Main Intake", value: "September & February" },
    ],
    highlights: [
      "100% English-medium instruction throughout the 6-year programme",
      "Safe European lifestyle with comfortable student hostels",
      "No donation or capitation fee for admission",
      "Guidance on university shortlisting, apostille, and visa processing",
    ],
  },
  {
    slug: "uzbekistan",
    name: "Uzbekistan",
    code: "UZ",
    eyebrow: "MBBS in Uzbekistan · Top Destination",
    heroImage: "/abroad/uzbekistan.jpg",
    heroAlt: "Registan Square in Samarkand, Uzbekistan",
    mbbsSeats: "Government medical university MBBS seats available for Indian NEET-qualified students",
    overview:
      "Uzbekistan has emerged as a popular choice for affordable MBBS studies abroad, featuring government medical institutes with English-medium curricula and close cultural proximity to India.",
    quickFacts:
      "Short direct flights from India, low cost of living, and dedicated international student departments make Uzbekistan convenient for students and families.",
    facts: [
      { label: "Course Duration", value: "6 Years (including clinical internship)" },
      { label: "Medium of Instruction", value: "English" },
      { label: "Eligibility", value: "Class 12 PCB (50%) + NEET Qualified" },
      { label: "Recognition", value: "NMC / WHO / WDOMS Listed" },
      { label: "Main Intake", value: "September" },
    ],
    highlights: [
      "Affordable annual tuition and hostel living expenses",
      "Short flight duration from New Delhi and major Indian hubs",
      "Indian warden and mess facilities in major university hostels",
      "Guided admission, invitation letter, and visa assistance",
    ],
  },
  {
    slug: "kazakhstan",
    name: "Kazakhstan",
    code: "KZ",
    eyebrow: "MBBS in Kazakhstan · Top Destination",
    heroImage: "/abroad/kazakhstan.jpg",
    heroAlt: "Shymbulak mountains near Almaty, Kazakhstan",
    mbbsSeats: "English-medium MBBS seats at National & State Medical Universities in Almaty, Astana & Shymkent",
    overview:
      "Kazakhstan is known for its national and state medical universities offering 5 to 6-year MBBS programmes tailored to international students, with strong clinical infrastructure in Almaty, Astana, and Shymkent.",
    quickFacts:
      "Kazakh medical universities provide structured FMGE/NExT-oriented coaching support alongside hands-on hospital training.",
    facts: [
      { label: "Course Duration", value: "5–6 Years (per NMC guidelines)" },
      { label: "Medium of Instruction", value: "English" },
      { label: "Eligibility", value: "Class 12 PCB (50%) + NEET Qualified" },
      { label: "Recognition", value: "NMC / WHO / WDOMS Listed" },
      { label: "Main Intake", value: "September" },
    ],
    highlights: [
      "Direct admission based on Class 12 marks and NEET qualification",
      "Budget-friendly tuition and accommodation options",
      "Modern simulation labs and affiliated teaching hospitals",
      "Complete pre-departure briefing and airport pickup coordination",
    ],
  },
  {
    slug: "kyrgyzstan",
    name: "Kyrgyzstan",
    code: "KG",
    eyebrow: "MBBS in Kyrgyzstan · Top Destination",
    heroImage: "/abroad/kyrgyzstan.jpg",
    heroAlt: "Ala-Too Square and Tian Shan Mountains in Bishkek, Kyrgyzstan",
    mbbsSeats: "Direct MBBS seats across NMC-listed medical universities in Bishkek & Osh",
    overview:
      "Kyrgyzstan is one of the most cost-effective destinations for MBBS abroad, hosting thousands of Indian medical students across recognised universities in Bishkek and Osh.",
    quickFacts:
      "English-medium MBBS tracks, straightforward admission procedures, and familiar Indian hostel support make Kyrgyzstan accessible for families seeking budget-conscious options.",
    facts: [
      { label: "Course Duration", value: "6 Years (including internship)" },
      { label: "Medium of Instruction", value: "English" },
      { label: "Eligibility", value: "Class 12 PCB (50%) + NEET Qualified" },
      { label: "Recognition", value: "NMC / WHO / WDOMS Listed" },
      { label: "Main Intake", value: "September" },
    ],
    highlights: [
      "Low overall tuition and living cost compared to private Indian colleges",
      "Large, supportive Indian student community",
      "No separate entrance exam required beyond NEET",
      "Dedicated Future Step support for documentation and travel",
    ],
  },
  {
    slug: "tajikistan",
    name: "Tajikistan",
    code: "TJ",
    eyebrow: "MBBS in Tajikistan · Top Destination",
    heroImage: "/abroad/tajikistan.jpg",
    heroAlt: "Ismail Somoni Monument and Rudaki Park in Dushanbe, Tajikistan",
    mbbsSeats: "Government-backed MBBS seats in Dushanbe with dedicated international student quota",
    overview:
      "Tajikistan offers government-backed medical education in Dushanbe with English-medium instruction, affordable fee structures, and practical clinical training in state hospitals.",
    quickFacts:
      "With peaceful campuses, low living expenses, and direct regional connectivity, Tajikistan is a growing option for Indian medical aspirants.",
    facts: [
      { label: "Course Duration", value: "6 Years (including internship)" },
      { label: "Medium of Instruction", value: "English" },
      { label: "Eligibility", value: "Class 12 PCB (50%) + NEET Qualified" },
      { label: "Recognition", value: "NMC / WHO / WDOMS Listed" },
      { label: "Main Intake", value: "September" },
    ],
    highlights: [
      "Affordable tuition at state medical institutions",
      "Safe campus environment with Indian mess availability",
      "Clinical exposure across multi-department teaching hospitals",
      "Step-by-step visa, attestation, and admission support",
    ],
  },
  {
    slug: "philippines",
    name: "Philippines",
    code: "PH",
    eyebrow: "MBBS in Philippines · Top Destination",
    heroImage: "/abroad/philippines.jpg",
    heroAlt: "Chocolate Hills in Bohol, Philippines",
    mbbsSeats: "English-medium MBBS / MD seats in CHED & WDOMS-listed medical colleges",
    overview:
      "The Philippines follows the US-based MD medical education system with 100% English instruction, high USMLE/NExT readiness, and a tropical climate similar to South India.",
    quickFacts:
      "Known for strong English proficiency, high clinical patient inflow, and warm hospitality, the Philippines is a long-standing favourite among South Indian students.",
    facts: [
      { label: "Course Duration", value: "BS + MD (5.5–6 Years)" },
      { label: "Medium of Instruction", value: "English" },
      { label: "Eligibility", value: "Class 12 PCB (50%) + NEET Qualified" },
      { label: "Recognition", value: "CHED / WHO / WDOMS / ECFMG" },
      { label: "Main Intake", value: "September / October" },
    ],
    highlights: [
      "US-patterned MD curriculum with strong problem-based learning",
      "English-speaking environment both on campus and in hospitals",
      "Tropical climate and food habits familiar to South Indian students",
      "Counselling on NMC compliance, BS+MD structure, and admissions",
    ],
  },
];
