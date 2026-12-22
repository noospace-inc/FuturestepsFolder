import type { Metadata } from "next";
import { LegalDocument } from "@frontend/components/legal-document";
import { seoMetadata } from "@shared/seo";
import siteData from "@shared/data/site.json";

export const metadata: Metadata = seoMetadata(
  "Terms & Conditions",
  "Terms and Conditions for using the Future Step Global Edu Services website and admission guidance services.",
);

export default function TermsPage() {
  return (
    <LegalDocument title="Terms & Conditions">
      <section id="legal-1">
        <h2>1. Acceptance &amp; Scope of Services</h2>
        <ol>
          <li>By using our website, you agree to follow these Terms &amp; Conditions and our Privacy Policy.</li>
          <li>
            We provide educational consultancy, admission guidance, and career support to students across Tamil Nadu,
            Puducherry, and Bengaluru.
          </li>
          <li>
            Admission is subject to the eligibility criteria, counselling rules, and approval of the respective colleges
            and universities.
          </li>
        </ol>
      </section>

      <section id="legal-2">
        <h2>2. Student Responsibilities, Fees &amp; Policies</h2>
        <ol start={4}>
          <li>Students must provide correct personal details and valid, genuine academic documents.</li>
          <li>Course fees, admission fees, and other institutional charges may vary depending on the institution.</li>
          <li>
            We are not responsible for changes in college admission policies, institutional rules, fee revisions, seat
            availability, or admission decisions.
          </li>
          <li>
            Students&apos; personal information is protected and used only for providing our counselling services and
            related admission purposes.
          </li>
          <li>Any service charges and refunds will be subject to the agreed terms and applicable policies.</li>
          <li>We reserve the right to update these Terms &amp; Conditions whenever necessary.</li>
        </ol>
      </section>

      <section id="legal-3">
        <h2>3. Contact</h2>
        <p>
          10. For further information or queries, please contact <strong>{siteData.brand}</strong>:
        </p>
        <ul>
          <li>
            <strong>Office Address:</strong> {siteData.contact.address}
          </li>
          <li>
            <strong>Phone:</strong>{" "}
            <a href={`tel:${siteData.contact.phone.replace(/\s+/g, "")}`}>{siteData.contact.phone}</a>
          </li>
          <li>
            <strong>WhatsApp:</strong>{" "}
            <a
              href={`https://wa.me/${siteData.contact.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
            >
              {siteData.contact.whatsapp}
            </a>
          </li>
          <li>
            <strong>Website:</strong>{" "}
            <a href={siteData.contact.website} target="_blank" rel="noreferrer">
              futurestepsedu.in
            </a>
          </li>
        </ul>
        <p>Thank you for choosing Future Step Global Edu Services!</p>
      </section>
    </LegalDocument>
  );
}
