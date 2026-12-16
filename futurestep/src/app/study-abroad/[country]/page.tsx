import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb, EnquiryForm, SectionHeader } from "@/components/foundation";
import { abroadDestinations } from "@/data/abroad";
import { seoMetadata } from "@/data/seo";

type Props = { params: Promise<{ country: string }> };

export function generateStaticParams() {
  return abroadDestinations.map((dest) => ({ country: dest.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country: slug } = await params;
  const dest = abroadDestinations.find((item) => item.slug === slug);
  return dest
    ? seoMetadata(
        `Study MBBS in ${dest.name}`,
        `Explore MBBS admission in ${dest.name} for Indian students — eligibility, duration, recognition, and guidance from Future Step Global Edu Services.`
      )
    : seoMetadata("Destination not found", "The requested study abroad destination is unavailable.");
}

export default function StudyAbroadCountryPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="guide-hero">
          <div className="container">
            <p className="eyebrow">Loading study abroad destination...</p>
          </div>
        </div>
      }
    >
      <StudyAbroadCountryContent params={params} />
    </Suspense>
  );
}

async function StudyAbroadCountryContent({ params }: Props) {
  const { country: slug } = await params;
  const dest = abroadDestinations.find((item) => item.slug === slug);
  if (!dest) notFound();

  return (
    <>
      <section className="guide-hero">
        <div className="container">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Study in Abroad" },
              { label: dest.name },
            ]}
          />
          <p className="eyebrow">{dest.eyebrow}</p>
          <h1 className="display">
            Study in <span className="accent-word">{dest.name}</span>
          </h1>
          <p className="guide-intro">{dest.overview}</p>
        </div>
      </section>

      <section className="guide-section">
        <div className="container">
          <SectionHeader number="01" label="Quick facts" before="Key details for" accent={dest.name} />
          <p className="guide-intro" style={{ marginBottom: "28px" }}>
            {dest.quickFacts}
          </p>
          <dl className="contact-defs" style={{ marginBottom: "36px" }}>
            {dest.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="what-you-get">
            <p className="eyebrow">Why students choose {dest.name}</p>
            <ul>
              {dest.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="guide-section guide-alt" id="enquiry">
        <div className="container contact-layout">
          <div>
            <SectionHeader number="02" label="Admission guidance" before={`Apply for ${dest.name}`} accent="MBBS" />
            <p className="guide-intro">
              Speak with our counsellors for university shortlisting, fee breakdown, NEET eligibility verification, and visa documentation for {dest.name}.
            </p>
          </div>
          <div>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
