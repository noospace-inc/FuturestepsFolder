"use client";

import { useState, type FormEvent } from "react";

type FeeStructureDownloadProps = {
  id: string;
  name: string;
  programme: string;
  city: string;
  state: string;
  type: string;
  category: string;
  counselling: string;
  duration: string;
  eligibility: string;
  entrance: string;
  recognition: string;
  fees?: string;
  feePdfUrl?: string;
  programmes?: string[];
};

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function buildFeeStructurePdf(props: FeeStructureDownloadProps): Blob {
  const streamOps: string[] = [];
  let y = 760;

  const addLine = (text: string, size: number, bold = false, color = "0.04 0.12 0.29", indent = 50) => {
    if (y < 60) return;
    streamOps.push("BT");
    streamOps.push(`/${bold ? "F2" : "F1"} ${size} Tf`);
    streamOps.push(`${color} rg`);
    streamOps.push(`1 0 0 1 ${indent} ${y} Tm`);
    streamOps.push(`(${escapePdfText(text)}) Tj`);
    streamOps.push("ET");
    y -= size + 6;
  };

  streamOps.push("0.12 0.44 0.85 rg 40 735 515 48 re f");
  streamOps.push("BT /F2 15 Tf 1 1 1 rg 1 0 0 1 52 762 Tm (FUTURE STEP GLOBAL EDU SERVICES) Tj ET");
  streamOps.push("BT /F1 10 Tf 0.88 0.95 1 rg 1 0 0 1 52 746 Tm (Official College Fee Structure & Admissions Summary) Tj ET");

  y = 710;
  for (const line of wrapText(props.name, 58)) {
    addLine(line, 14, true, "0.05 0.12 0.24", 44);
  }
  addLine(`${props.programme}  |  ${props.city}, ${props.state}  |  ${props.type}`, 10, false, "0.35 0.42 0.52", 44);
  y -= 6;
  streamOps.push(`0.82 0.88 0.95 RG 1 w 44 ${y} m 555 ${y} l S`);
  y -= 18;

  const rows: Array<[string, string]> = [
    ["Programme", props.programme],
    ["Institution Category", `${props.category} (${props.type})`],
    ["Course Duration", props.duration],
    ["Counselling Body", props.counselling],
    ["Entrance / Eligibility", `${props.entrance} - ${props.eligibility}`],
    ["Recognition", props.recognition],
    [
      "Fee Structure",
      props.fees && props.fees.trim()
        ? props.fees.trim()
        : `Tuition & hostel fees vary by quota (${props.type} / Management / NRI) as notified by ${props.counselling}. Contact Future Step for the latest academic year seat-wise fee schedule.`,
    ],
  ];

  if (props.programmes && props.programmes.length > 0) {
    rows.push(["Courses Offered", props.programmes.join(", ")]);
  }

  for (const [label, value] of rows) {
    addLine(label.toUpperCase(), 8.5, true, "0.12 0.44 0.85", 44);
    for (const line of wrapText(value, 84)) {
      addLine(line, 10, false, "0.10 0.14 0.20", 44);
    }
    y -= 4;
  }

  y -= 8;
  streamOps.push(`0.82 0.88 0.95 RG 1 w 44 ${y} m 555 ${y} l S`);
  y -= 18;
  addLine("ADMISSIONS & FEE COUNSELLING DESK", 9.5, true, "0.05 0.12 0.24", 44);
  addLine("Future Step Global Edu Services - R.S. Puram, Coimbatore, Tamil Nadu", 9, false, "0.30 0.35 0.42", 44);
  addLine("Phone / WhatsApp: +91 86087 17677  |  +91 88385 34071  |  https://futurestepsedu.in", 9, false, "0.30 0.35 0.42", 44);

  const contentStream = streamOps.join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj",
    `4 0 obj << /Length ${contentStream.length} >> stream\n${contentStream}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += `${obj}\n`;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function FeeStructureDownloadButton(props: FeeStructureDownloadProps) {
  const [open, setOpen] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const triggerDownload = async () => {
    if (props.feePdfUrl && props.feePdfUrl.trim()) {
      const targetUrl = props.feePdfUrl.trim();
      try {
        if (targetUrl.startsWith("/")) {
          const resp = await fetch(targetUrl);
          if (resp.ok) {
            const blob = await resp.blob();
            const objUrl = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = objUrl;
            a.download = `${props.id || "college"}-fee-structure.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
            return;
          }
        }
      } catch {
        // Fall through to direct link open
      }
      const a = document.createElement("a");
      a.href = targetUrl;
      a.download = `${props.id || "college"}-fee-structure.pdf`;
      a.target = "_blank";
      a.rel = "noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    const blob = buildFeeStructurePdf(props);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${props.id || "college"}-fee-structure.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = studentName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanCity = city.trim();

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (cleanPhone.length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (cleanCity.length < 2) {
      setError("Please enter your city.");
      return;
    }

    setSubmitting(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          city: cleanCity,
          course: props.programme,
          college: props.name,
          message: `Downloaded fee structure PDF for ${props.name}`,
          consent: true,
          sourcePage: window.location.pathname,
          utmSource: params.get("utm_source") || "",
          utmMedium: params.get("utm_medium") || "",
          utmCampaign: params.get("utm_campaign") || "",
        }),
      });

      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error || "Unable to submit details. Please verify your inputs.");
        return;
      }

      await triggerDownload();
      setOpen(false);
      setStudentName("");
      setPhone("");
      setEmail("");
      setCity("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "11px 14px",
    borderRadius: "10px",
    border: "1px solid #cbd5e1",
    background: "#f8fafc",
    fontSize: "0.94rem",
    color: "#0f172a",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className="btn-primary"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 18px",
          borderRadius: "999px",
          border: "none",
          background: "linear-gradient(135deg, #1E6FD9, #0B4EA2)",
          color: "#ffffff",
          fontWeight: 600,
          fontSize: "0.9rem",
          cursor: "pointer",
          boxShadow: "0 6px 18px rgba(30, 111, 217, 0.22)",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Download Fee Structure</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fee-modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !submitting) setOpen(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(11, 31, 75, 0.56)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{
              width: "100%",
              maxWidth: "440px",
              background: "#ffffff",
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 28px 64px rgba(11, 31, 75, 0.3)",
              border: "1px solid #dbeafe",
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #0B1F4B, #1E6FD9)",
                padding: "20px 24px",
                color: "#ffffff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "12px",
              }}
            >
              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#7dd3fc", marginBottom: "4px" }}>
                  {props.programme} Fee Brochure
                </div>
                <h3 id="fee-modal-title" style={{ margin: 0, fontSize: "1.14rem", fontWeight: 700, color: "#ffffff" }}>
                  Download Fee Structure
                </h3>
                <p style={{ margin: "4px 0 0", fontSize: "0.82rem", color: "#dbeafe", lineHeight: 1.4 }}>
                  {props.name}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => !submitting && setOpen(false)}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.16)",
                  color: "#ffffff",
                  width: "34px",
                  height: "34px",
                  minWidth: "34px",
                  minHeight: "34px",
                  aspectRatio: "1 / 1",
                  padding: 0,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  cursor: "pointer",
                  fontSize: "1.1rem",
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>

            <div style={{ padding: "22px 24px" }}>
              {error && (
                <div
                  style={{
                    background: "#fef2f2",
                    color: "#b91c1c",
                    border: "1px solid #fecaca",
                    borderRadius: "10px",
                    padding: "9px 12px",
                    fontSize: "0.84rem",
                    marginBottom: "14px",
                  }}
                >
                  {error}
                </div>
              )}

              <div style={{ display: "grid", gap: "14px" }}>
                <label style={{ display: "grid", gap: "6px", fontSize: "0.84rem", fontWeight: 600, color: "#1e293b" }}>
                  Full Name *
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter your full name"
                    style={inputStyle}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "0.84rem", fontWeight: 600, color: "#1e293b" }}>
                  Phone Number *
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    style={inputStyle}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "0.84rem", fontWeight: 600, color: "#1e293b" }}>
                  Email Address *
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    style={inputStyle}
                  />
                </label>

                <label style={{ display: "grid", gap: "6px", fontSize: "0.84rem", fontWeight: 600, color: "#1e293b" }}>
                  City *
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Coimbatore"
                    style={inputStyle}
                  />
                </label>
              </div>

              <p style={{ margin: "14px 0 0", fontSize: "0.76rem", color: "#64748b", lineHeight: 1.45 }}>
                Your PDF will start downloading immediately after submitting. Future Step may share official seat-matrix &amp; fee updates.
              </p>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "18px" }}>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setOpen(false)}
                  style={{
                    padding: "10px 16px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#334155",
                    fontWeight: 600,
                    fontSize: "0.88rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: "10px 20px",
                    borderRadius: "10px",
                    border: "none",
                    background: "linear-gradient(135deg, #1E6FD9, #0B4EA2)",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: "0.88rem",
                    cursor: submitting ? "wait" : "pointer",
                    boxShadow: "0 6px 16px rgba(30, 111, 217, 0.25)",
                  }}
                >
                  {submitting ? "Preparing PDF..." : "Submit & Download PDF"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
