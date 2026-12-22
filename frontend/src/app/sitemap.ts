import type { MetadataRoute } from "next";
import courses from "@data/courses.json";
import blogPosts from "@data/blog-posts.json";
import { studyRegions } from "@shared/data/regions";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://futurestep.example";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/about-us`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/student-services`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/partner-with-us`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contact-us`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/courses`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    ...courses.map((course) => ({ url: `${siteUrl}/courses/${course.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${siteUrl}/study-in-india`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    ...studyRegions.map((region) => ({ url: `${siteUrl}/study-in-india/${region.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${siteUrl}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 },
    ...blogPosts.map((post) => ({ url: `${siteUrl}/blog/${post.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.4 })),
    { url: `${siteUrl}/faqs`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/privacy-policy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/terms-and-conditions`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/style-guide`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
  ];
}

