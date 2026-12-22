import { ArrowRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Partner registration received", robots: { index: false, follow: true } };
export default function PartnerThanks() { return <section className="container foundation-home thanks-page"><p className="eyebrow">Thank you</p><h1 className="display">Partner details <span className="accent-word">validated</span></h1><p>The current demo form checks the details but does not store or send them. Connect an approved partner intake destination before accepting live registrations.</p><Link className="text-link" href="/partner-with-us">Back to partner information <span aria-hidden="true"><ArrowRightIcon /></span></Link></section>; }
