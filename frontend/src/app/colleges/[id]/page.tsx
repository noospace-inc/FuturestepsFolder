import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb } from "@frontend/components/foundation";
import { CollegeDetailSkeleton } from "@frontend/components/skeletons";
import { CollegeContactCard } from "@frontend/components/college-contact-card";
import { FeeStructureDownloadButton } from "@frontend/components/fee-structure-download";
import { allDetailedColleges } from "@shared/data/college-lookup";
import { getPublicCollegeById, getPublicSiteSettings } from "@backend/db/admin-store";
import { seoMetadata } from "@shared/seo";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return allDetailedColleges.map((college) => ({ id: college.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const college = await getPublicCollegeById(id);
  return college
    ? seoMetadata(
        `${college.name} — ${college.programme} Admissions`,
        `Explore ${college.name} (${college.city}, ${college.state}) for ${college.programme} admissions, counselling through ${college.counselling}, eligibility, and Future Step guidance.`,
      )
    : seoMetadata("College not found", "The requested college page is unavailable.");
}

export default function CollegeDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<CollegeDetailSkeleton />}>
      <CollegeDetailContent params={params} />
    </Suspense>
  );
}

async function CollegeDetailContent({ params }: Props) {
  const { id } = await params;
  const [college, siteSettings] = await Promise.all([
    getPublicCollegeById(id),
    getPublicSiteSettings(),
  ]);
  if (!college) notFound();
  const courseSlug = college.courseHref.replace(/^\/courses\//, "");
  const effectiveFeePdfUrl = college.feePdfUrl || siteSettings.courseFeePdfs?.[courseSlug] || undefined;

  const photoSrc = college.photo ?? "/images/campus-placeholder.webp";

  const particularsRows: [string, string, boolean?][] = [
    ["College Name", college.name],
    ["Programme", college.programme],
    ["Degree Equivalent", college.degree],
    ...(college.programmes?.length ? [["Courses Offered", college.programmes.join(" · ")] as [string, string]] : []),
    ["Course Duration", college.duration],
    ["Location", `${college.city}, ${college.state}`],
    ["Region / Zone", college.zone ? `${college.zone} (${college.state})` : college.state],
    ["Institution Category", `${college.category} (${college.type})`],
    ["Counselling Body", college.counselling, true],
    ["Entrance / Eligibility", `${college.entrance} · ${college.eligibility}`],
    ["Recognition", college.recognition],
    ["Admission Support", "Shortlisting, Fee Comparison, Documentation & Education Loan Guidance"],
  ];

  return (
    <div className="college-page">
      <div className="container">
        <div className="college-page-breadcrumb">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: college.programme, href: college.courseHref },
              { label: college.name },
            ]}
          />
        </div>

        {/* Top Overview Banner Card (matches reference layout) */}
        <section className="college-hero-card" aria-label={`${college.name} overview`}>
          <div className="college-hero-bar">
            {college.logo && (
              <div className="college-hero-logo">
                <Image
                  src={college.logo}
                  alt={`${college.name} logo`}
                  width={44}
                  height={44}
                  unoptimized
                />
              </div>
            )}
            <h1>
              {college.name} ({college.programme})
            </h1>
          </div>
          <div className="college-hero-body">
            <div className="college-hero-media">
              <Image
                src={photoSrc}
                alt={`${college.name} campus`}
                width={640}
                height={420}
                unoptimized
                priority
                className="college-hero-photo"
              />
            </div>

            <div className="college-hero-copy">
              <div className="college-overview-block">
                <h2>OVERVIEW</h2>
                <p>{college.overviewText}</p>
              </div>
              <div className="college-quickfacts-block">
                <h2>QUICK FACTS</h2>
                <p>{college.quickFactsText}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Two-Column Lower Section: Particulars Table + Guidance Card */}
        <section className="college-lower-grid" aria-label="College particulars and guidance">
          <div className="college-particulars-card">
            <table className="college-particulars-table">
              <thead>
                <tr>
                  <th scope="col">Particulars</th>
                  <th scope="col">{college.programme} College Details</th>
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
              <Link href={college.courseHref} className="text-link">
                ← Back to {college.programme} colleges
              </Link>
              <FeeStructureDownloadButton
                id={college.id}
                name={college.name}
                programme={college.programme}
                city={college.city}
                state={college.state}
                type={college.type}
                category={college.category}
                counselling={college.counselling}
                duration={college.duration}
                eligibility={college.eligibility}
                entrance={college.entrance}
                recognition={college.recognition}
                fees={college.fees}
                feePdfUrl={effectiveFeePdfUrl}
                programmes={college.programmes}
              />
            </div>
          </div>

          <CollegeContactCard collegeName={college.name} programme={college.programme} />
        </section>
      </div>
    </div>
  );
}
