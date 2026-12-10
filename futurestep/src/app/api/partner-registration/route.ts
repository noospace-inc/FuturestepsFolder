const partnerTypes = ["Educational Consultants", "College Representatives", "Freelancers", "Referral Partners"];

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ ok: true, message: "Thanks. Your registration details were received by the demo form." }, { status: 202 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const type = typeof body.partnerType === "string" ? body.partnerType : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const state = typeof body.state === "string" ? body.state.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const digits = phone.replace(/\D/g, "");
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const experience = typeof body.experience === "string" ? body.experience.trim() : "";

  if (name.length < 2) return Response.json({ error: "Please enter your name." }, { status: 400 });
  if (!partnerTypes.includes(type)) return Response.json({ error: "Please select a partner type." }, { status: 400 });
  if (!city) return Response.json({ error: "Please enter your city." }, { status: 400 });
  if (!state) return Response.json({ error: "Please enter your state." }, { status: 400 });
  if (digits.length < 7 || digits.length > 15) return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (experience && (!Number.isInteger(Number(experience)) || Number(experience) < 0)) return Response.json({ error: "Experience must be a whole number of years, or left blank." }, { status: 400 });

  return Response.json({ ok: true, message: "Your details passed validation. Connect partner intake storage before accepting live registrations." }, { status: 202 });
}
