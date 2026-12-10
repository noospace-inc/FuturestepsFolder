export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const phoneDigits = phone.replace(/\D/g, "");
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const marks = typeof body.marks === "string" ? body.marks.trim() : "";

  if (name.length < 2) return Response.json({ error: "Please enter your name." }, { status: 400 });
  if (phoneDigits.length < 7 || phoneDigits.length > 15) return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (marks && (!Number.isFinite(Number(marks)) || Number(marks) < 0 || Number(marks) > 100)) return Response.json({ error: "Class 12 percentage must be between 0 and 100." }, { status: 400 });
  if (body.consent !== "on" && body.consent !== true) return Response.json({ error: "Please provide consent to be contacted." }, { status: 400 });

  // Stub: connect an approved CRM or lead store here before launch.
  return Response.json({ ok: true, message: "The demo endpoint validated your enquiry. Connect a lead destination before collecting live enquiries." }, { status: 202 });
}
