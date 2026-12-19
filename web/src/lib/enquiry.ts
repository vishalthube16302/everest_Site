// The website enquiry form posts here. Salesforce (FW3 org) saves an Enquiry and makes an
// Opportunity with LeadSource "Web", the same flow as the old Lightning form.
// Apex class WebsiteInquiryApi in the FW3 project. See docs/DECISIONS.md (2026-12-19).
export const ENQUIRY_ENDPOINT =
  "https://fwseries3-dev-ed.develop.my.site.com/External/services/apexrest/website-inquiry";

// Must match the active values of Opportunity.Product_Category__c in Salesforce, word for word.
// If a value changes there, change it here too, or the form answers "check your details".
export const ENQUIRY_CATEGORIES = [
  "Air Compressor",
  "Oil Free Air Compressor",
  "Dental-Medical Oil Free Air Compressor",
  "Oil Free Air Compressor Motor",
  "Screw Air Compressor",
  "Hydraulic Hand Pallet Truck",
  "Manual Fork Stacker",
  "Semi Electric Lifting Table",
] as const;

export type EnquiryInput = {
  fullName: string;
  phone: string;
  productCategory: string;
  message: string;
  website: string; // honeypot, hidden from people
  elapsedMs: number;
};

export type EnquiryResult = { ok: true } | { ok: false; error: string };

const SEND_FAILED = "Sorry, we could not send your enquiry. Please try again or WhatsApp us.";

// text/plain keeps this a "simple" request: no CORS preflight, one round trip.
export async function sendEnquiry(input: EnquiryInput): Promise<EnquiryResult> {
  try {
    const response = await fetch(ENQUIRY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(input),
    });
    const data = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (response.ok && data?.ok) return { ok: true };
    return { ok: false, error: data?.error || SEND_FAILED };
  } catch {
    return { ok: false, error: SEND_FAILED };
  }
}

// Same rule as Salesforce: optional +, digits, spaces, dashes, brackets; 7 to 15 digits.
export function isValidPhone(phone: string) {
  if (!/^\+?[0-9 ()-]+$/.test(phone.trim())) return false;
  const digits = phone.replace(/\D/g, "").length;
  return digits >= 7 && digits <= 15;
}
