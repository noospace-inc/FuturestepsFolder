import { ArrowRightIcon } from "@frontend/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Enquiry received", robots: { index: false, follow: true } };
export default function EnquiryThanks() { return <section className="container foundation-home thanks-page"><p className="eyebrow">Thank you</p><h1 className="display">Your enquiry is <span className="accent-word">validated</span></h1><p>The current demo form checks the details but does not store or send them. Connect an approved lead destination before accepting live enquiries.</p><Link className="text-link" href="/">Return to home <span aria-hidden="true"><ArrowRightIcon /></span></Link></section>; }
