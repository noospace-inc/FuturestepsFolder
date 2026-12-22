"use client";

import { ArrowUpRightIcon, ArrowRightIcon } from "@frontend/components/icons";
import { useState, type FormEvent } from "react";
import { buildPartnerWhatsAppUrl } from "@shared/whatsapp";

const audiences = [
  {
    name: "Educational Consultants",
    who: "Independent education advisors and counselling centres guiding Class 12 and graduate students toward MBBS, BDS, Engineering, Nursing, and Allied Health admissions.",
    offers: [
      "Direct access to verified fee structures and seat matrices across 200+ tie-up colleges",
      "Dedicated Future Step coordinator for application tracking and counselling round updates",
      "Transparent written partnership terms and timely settlement support",
    ],
    steps: [
      "Submit your consultancy profile via the registration form below",
      "Align on target courses, regions, and student-support workflows",
      "Begin referring and co-guiding students with full admission visibility",
    ],
  },
  {
    name: "College Representatives",
    who: "Authorised institutional admissions officers and outreach teams representing accredited colleges across Tamil Nadu, Puducherry, and Bengaluru.",
    offers: [
      "Structured listing of verified programmes, intake norms, and campus highlights",
      "Pre-counselled, eligibility-checked student enquiries matched to your courses",
      "Coordinated campus visits, documentation verification, and reporting support",
    ],
    steps: [
      "Register your institution and authorised admissions contact details",
      "Share official fee schedules, accreditation records, and seat availability",
      "Start receiving qualified student enquiries with dedicated Future Step coordination",
    ],
  },
  {
    name: "Freelancers",
    who: "Teachers, career mentors, academic coordinators, and education-focused professionals who guide students and families in their local community.",
    offers: [
      "Simple individual onboarding with complete course and college reference materials",
      "End-to-end counselling backup from our Coimbatore team for NEET, TNEA, and merit rounds",
      "Clear referral tracking and dedicated counsellor support for every student you introduce",
    ],
    steps: [
      "Register as an individual partner with your city and experience details",
      "Complete a quick orientation on Future Step courses and admission processes",
      "Introduce interested students and track their counselling progress",
    ],
  },
  {
    name: "Referral Partners",
    who: "Coaching institutes, tuition centres, alumni networks, and community organisations whose students seek trusted higher education admission guidance.",
    offers: [
      "Verified admission guidance across Medical, Dental, Engineering, Pharmacy, Law, and Nursing",
      "Regular status updates from first enquiry through final college reporting",
      "Co-branded student guidance workshops and transparent referral coordination",
    ],
    steps: [
      "Share your organisation details through the partner registration form",
      "Confirm your preferred referral workflow and student communication process",
      "Connect students and parents with Future Step counsellors for personalised shortlisting",
    ],
  },
];

const partnerBenefits = [
  { metric: "200+", label: "Tie-up colleges across Tamil Nadu, Puducherry & Bengaluru" },
  { metric: "100%", label: "Dedicated counsellor coordination & transparent admission tracking" },
  { metric: "24–48 hrs", label: "Fast partner onboarding & verified college brochure resources" },
];

type PartnerType = (typeof audiences)[number]["name"];

export function PartnerAudiences() {
  const [active, setActive] = useState<PartnerType>(audiences[0].name);
  const [partnerType, setPartnerType] = useState<PartnerType>(audiences[0].name);
  const selected = audiences.find((item) => item.name === active) ?? audiences[0];
  const register = () => {
    setPartnerType(active);
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    document.getElementById("partner-registration")?.scrollIntoView({ behavior, block: "start" });
  };
  return <>
    <section className="partner-audience-section"><div className="container"><div className="partner-audience-layout"><nav className="partner-audience-tabs" role="tablist" aria-label="Partner audiences">{audiences.map((item) => <button key={item.name} id={`partner-tab-${audiences.indexOf(item)}`} role="tab" aria-selected={active === item.name} aria-controls="partner-audience-panel" onClick={() => setActive(item.name)}>{item.name}<span aria-hidden="true"><ArrowRightIcon /></span></button>)}</nav><div className="partner-audience-panel" role="tabpanel" id="partner-audience-panel" aria-labelledby={`partner-tab-${audiences.findIndex((item) => item.name === active)}`}><p className="eyebrow">Partner audience</p><h2 className="display">{selected.name}</h2><div className="partner-panel-content"><section><h3>Who it is for</h3><p>{selected.who}</p></section><section><h3>What we offer</h3><ul className="partner-offer-list">{selected.offers.map((offer) => <li key={offer}>{offer}</li>)}</ul></section><section><h3>How it works</h3><ol className="partner-steps">{selected.steps.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol></section></div><button className="button button-primary" onClick={register}>Register as partner <span aria-hidden="true"><ArrowUpRightIcon /></span></button></div></div></div></section>
    <section className="partner-benefits section-warm"><div className="container"><p className="eyebrow">Partner benefits</p><div className="partner-benefit-row">{partnerBenefits.map((benefit) => <div key={benefit.label}><strong>{benefit.metric}</strong><span>{benefit.label}</span></div>)}</div></div></section>
    <PartnerRegistrationForm partnerType={partnerType} onPartnerTypeChange={setPartnerType} />
  </>;
}

function PartnerRegistrationForm({ partnerType, onPartnerTypeChange }: { partnerType: PartnerType; onPartnerTypeChange: (value: PartnerType) => void }) {
  const [status, setStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Sending registration…");
    const form = event.currentTarget;
    const params = new URLSearchParams(window.location.search);
    const payload = {
      ...Object.fromEntries(new FormData(form).entries()),
      sourcePage: window.location.pathname,
      utmSource: params.get("utm_source") ?? "",
      utmMedium: params.get("utm_medium") ?? "",
      utmCampaign: params.get("utm_campaign") ?? "",
    };
    try {
      const response = await fetch("/api/partner-registration", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (response.ok) { window.location.assign(buildPartnerWhatsAppUrl(payload)); return; }
      setStatus(result.error ?? "Please review the form and try again.");
    } catch { setStatus("Unable to send right now. Please try again."); }
  }

  return <section className="partner-registration" id="partner-registration"><div className="container partner-registration-grid"><div><p className="eyebrow">Partner registration</p><h2 className="display">Start a conversation.</h2><p>Share your details and preferred partnership category. Our Coimbatore partnerships team will connect with you to discuss onboarding and student-support coordination.</p></div><form className="partner-form" onSubmit={submit}>
    <div className="partner-form-grid"><label className="field"><span>Name *</span><input name="name" required autoComplete="name" /></label><label className="field"><span>Organisation</span><input name="organisation" autoComplete="organization" /></label><label className="field"><span>Partner type *</span><select name="partnerType" required value={partnerType} onChange={(event) => onPartnerTypeChange(event.target.value as PartnerType)}>{audiences.map((item) => <option key={item.name}>{item.name}</option>)}</select></label><label className="field"><span>City *</span><input name="city" required autoComplete="address-level2" /></label><label className="field"><span>State *</span><input name="state" required autoComplete="address-level1" /></label><label className="field"><span>Phone *</span><input name="phone" type="tel" required autoComplete="tel" /></label><label className="field"><span>Email *</span><input name="email" type="email" required autoComplete="email" /></label><label className="field"><span>Experience (years)</span><input name="experience" type="number" min="0" step="1" inputMode="numeric" /></label><label className="field partner-message"><span>Message</span><textarea name="message" rows={4} /></label><div className="honeypot" aria-hidden="true"><label htmlFor="partner-website">Leave this field blank</label><input id="partner-website" name="website" tabIndex={-1} autoComplete="off" /></div></div>
    <button className="button button-primary" type="submit">Submit registration <span aria-hidden="true"><ArrowUpRightIcon /></span></button><p className="partner-form-status" role="status" aria-live="polite">{status}</p>
  </form></div></section>;
}
