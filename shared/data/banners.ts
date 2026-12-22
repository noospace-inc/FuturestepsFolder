import type { HomeBannerSlide } from "@backend/db/admin-store";

export const DEFAULT_HOME_BANNERS: HomeBannerSlide[] = [
  {
    id: "banner-mbbs",
    title: "MBBS Admissions 2026–27",
    subtitle: "Government, Private & Deemed Medical Colleges across South India & Abroad.",
    imageUrl: "/course_photos/medical.jpg",
    href: "/courses/medical",
  },
  {
    id: "banner-eng",
    title: "Top Engineering Colleges by Zone",
    subtitle: "Chennai, Coimbatore, Salem–Namakkal–Erode, Trichy & Bengaluru.",
    imageUrl: "/course_photos/engineering.jpg",
    href: "/courses/engineering",
  },
  {
    id: "banner-bds",
    title: "BDS & Healthcare Guidance",
    subtitle: "Transparent fee comparison, counselling support & direct admission assistance.",
    imageUrl: "/course_photos/dental.jpg",
    href: "/courses/dental",
  },
];
