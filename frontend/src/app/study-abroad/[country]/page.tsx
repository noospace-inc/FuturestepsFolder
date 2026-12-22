import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb } from "@frontend/components/foundation";
import { CollegeContactCard } from "@frontend/components/college-contact-card";
import { FeeStructureDownloadButton } from "@frontend/components/fee-structure-download";
import { CollegeDetailSkeleton } from "@frontend/components/skeletons";
import { abroadDestinations } from "@shared/data/abroad";
import { getPublicSiteSettings } from "@backend/db/admin-store";
import { seoMetadata } from "@shared/seo";

export const revalidate = 60;

type Props = { params: Promise<{ country: string }> };

export function generateStaticParams() {
  return abroadDestinations.map((dest) => ({ country: dest.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country: slug } = await params;
  const dest = abroadDestinations.find((item) => item.slug === slug);
  return dest
    ? seoMetadata(
        `MBBS Seats in ${dest.name} — Study Abroad`,
        `Explore MBBS seats and admission details in ${dest.name} for Indian students — eligibility, duration, recognition, and guidance from Future Step Global Edu Services.`,
      )
    : seoMetadata("Destination not found", "The requested study abroad destination is unavailable.");
}

export default function StudyAbroadCountryPage({ params }: Props) {
  return (
    <Suspense fallback={<CollegeDetailSkeleton />}>
      <StudyAbroadCountryContent params={params} />
    </Suspense>
  );
}

async function StudyAbroadCountryContent({ params }: Props) {
  const { country: slug } = await params;
  const dest = abroadDestinations.find((item) => item.slug === slug);
  if (!dest) notFound();
  const siteSettings = await getPublicSiteSettings();
  const feePdfUrl = siteSettings.abroadCommonFeePdfUrl || undefined;

  const particularsRows: [string, string, boolean?][] = [
    ["Destination Country", dest.name],
    ["Programme Offered", "MBBS (Medical Only)"],
    ["MBBS Seats", dest.mbbsSeats, true],
    ...dest.facts.map((fact): [string, string] => [fact.label, fact.value]),
    ["Key Highlights", dest.highlights.join(" · ")],
    ["Admission Support", "University Shortlisting, Fee Breakdown, NEET Verification & Visa Guidance"],
  ];

  return (
    <div className="college-page">
      <div className="container">
        <div className="college-page-breadcrumb">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Study in Abroad" },
              { label: `MBBS in ${dest.name}` },
            ]}
          />
        </div>

        {/* Common Hero Banner Card */}
        <section className="college-hero-card" aria-label={`MBBS in ${dest.name} overview`}>
          <div className="college-hero-bar">
            <h1>
              MBBS Seats in {dest.name} (Study Abroad)
            </h1>
          </div>
          <div className="college-hero-body">
            <div className="college-hero-media">
              <Image
                src={dest.heroImage}
                alt={dest.heroAlt}
                width={640}
                height={420}
                unoptimized
                priority
                className="college-hero-photo"
              />
            </div>

            <div className="college-hero-copy">
              <div className="college-overview-block">
                <h2>MBBS SEATS OVERVIEW</h2>
                <p>{dest.overview}</p>
              </div>
              <div className="college-quickfacts-block">
                <h2>QUICK FACTS</h2>
                <p>{dest.quickFacts}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Common Two-Column Particulars Table + Guidance Card */}
        <section className="college-lower-grid" aria-label="MBBS country particulars and guidance">
          <div className="college-particulars-card">
            <table className="college-particulars-table">
              <thead>
                <tr>
                  <th scope="col">Particulars</th>
                  <th scope="col">MBBS in {dest.name} Details</th>
                </tr>
              </thead>
              <tbody>
                {particularsRows.map(([label, value, highlight]) => (
                  <tr key={label} className={highlight ? "is-highlighted" : undefined}>
                    <th scope="row">{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div
              className="college-back-links"
              style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}
            >
              <Link href="/courses/medical" className="text-link">
                ← Explore MBBS Colleges in India
              </Link>
              <FeeStructureDownloadButton
                id={`mbbs-in-${dest.slug}`}
                name={`MBBS in ${dest.name}`}
                programme="MBBS Abroad"
                city={dest.name}
                state="Study Abroad"
                type="International Medical University"
                category="MBBS (Medical Only)"
                counselling="Future Step International Admissions"
                duration={dest.facts.find((f) => f.label === "Course Duration")?.value || "6 Years"}
                eligibility={dest.facts.find((f) => f.label === "Eligibility")?.value || "Class 12 PCB (50%) + NEET Qualified"}
                entrance="NEET UG Qualified"
                recognition={dest.facts.find((f) => f.label === "Recognition")?.value || "NMC / WHO / WDOMS Listed"}
                fees={dest.mbbsSeats}
                feePdfUrl={feePdfUrl}
              />
            </div>
          </div>

          <CollegeContactCard collegeName={`MBBS in ${dest.name}`} programme="MBBS Abroad" />
        </section>
      </div>
    </div>
  );
}
