"use client";

import { useMemo, useState } from "react";

export function EMICalculator() {
  const [amount, setAmount] = useState("");
  const [interest, setInterest] = useState("");
  const [years, setYears] = useState("");
  const emi = useMemo(() => {
    if (!amount.trim() || !interest.trim() || !years.trim()) return null;
    const principal = Number(amount);
    const annualRate = Number(interest);
    const months = Number(years) * 12;
    if (!Number.isFinite(principal) || !Number.isFinite(annualRate) || !Number.isFinite(months) || !(principal > 0) || !(annualRate >= 0) || !(months > 0)) return null;
    const monthlyRate = annualRate / 1200;
    if (monthlyRate === 0) return principal / months;
    const factor = Math.pow(1 + monthlyRate, months);
    return principal * monthlyRate * factor / (factor - 1);
  }, [amount, interest, years]);
  const formatted = emi === null ? null : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(emi);

  return <section className="emi-calculator" aria-labelledby="emi-title"><div className="emi-intro"><p className="eyebrow">Indicative only</p><h3 id="emi-title" className="display">Estimate a monthly payment.</h3><p>This is a basic estimate from the values you enter. Lender terms, fees and eligibility are not included.</p></div><div className="emi-inputs"><label className="field"><span>Loan amount (INR)</span><input type="number" min="1" step="1000" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Enter amount" /></label><label className="field"><span>Annual interest (%)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={interest} onChange={(event) => setInterest(event.target.value)} placeholder="Enter rate" /></label><label className="field"><span>Tenure (years)</span><input type="number" min="1" step="1" inputMode="numeric" value={years} onChange={(event) => setYears(event.target.value)} placeholder="Enter years" /></label><div className="emi-result" aria-live="polite"><span>Estimated monthly EMI</span><strong>{formatted ?? "—"}</strong><small>Indicative only. Confirm terms with the lender.</small></div></div></section>;
}
