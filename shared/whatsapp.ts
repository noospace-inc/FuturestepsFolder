import siteData from "@shared/data/site.json";

type FieldValue = FormDataEntryValue | string | undefined;

export function buildWhatsAppUrl(heading: string, entries: Array<[string, FieldValue]>): string {
  const digits = siteData.contact.whatsapp.replace(/\D/g, "");
  const lines = entries
    .map(([label, raw]) => {
      const value = typeof raw === "string" ? raw.trim() : "";
      return value ? `${label}: ${value}` : "";
    })
    .filter(Boolean);

  const message = [heading, ...lines].join("\n");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildEnquiryWhatsAppUrl(payload: Record<string, FieldValue>): string {
  return buildWhatsAppUrl("Hello Future Step, I would like to enquire about admissions:", [
    ["Name", payload.name],
    ["Phone", payload.phone],
    ["Email", payload.email],
    ["Course", payload.course],
    ["College", payload.college],
    ["Preferred State", payload.state],
    ["Class 12 %", payload.marks],
    ["Message", payload.message],
  ]);
}

export function buildPartnerWhatsAppUrl(payload: Record<string, FieldValue>): string {
  return buildWhatsAppUrl("Hello Future Step, I would like to register as a partner:", [
    ["Name", payload.name],
    ["Organisation", payload.organisation],
    ["Partner Type", payload.partnerType],
    ["City", payload.city],
    ["State", payload.state],
    ["Phone", payload.phone],
    ["Email", payload.email],
    ["Experience (years)", payload.experience],
    ["Message", payload.message],
  ]);
}
