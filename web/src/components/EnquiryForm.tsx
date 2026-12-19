"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ENQUIRY_CATEGORIES, isValidPhone, sendEnquiry, wakeSalesforce } from "@/lib/enquiry";
import { whatsappLink } from "@/lib/site";

// Plain HTML form: shows at once, posts straight to Salesforce (see lib/enquiry.ts).
type Props = { productName?: string; whatsapp: string; phoneDisplay: string; phoneHref: string };
type Gtag = (command: string, name: string, params?: Record<string, unknown>) => void;

const EMPTY = { fullName: "", phone: "", productCategory: "", message: "", website: "" };

export function EnquiryForm({ productName, whatsapp, phoneDisplay, phoneHref }: Props) {
  const startedAt = useRef<number | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof EMPTY, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [serverError, setServerError] = useState("");
  const [slow, setSlow] = useState(false);

  // After 5 seconds of sending, tell the person we are still working on it.
  useEffect(() => {
    if (state !== "sending") return;
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [state]);

  function set(name: keyof typeof EMPTY, value: string) {
    if (startedAt.current === null) wakeSalesforce();
    startedAt.current ??= Date.now();
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validate() {
    const found: typeof errors = {};
    if (!form.fullName.trim()) found.fullName = "Please enter your name.";
    if (!isValidPhone(form.phone)) found.phone = "Please enter a valid phone number.";
    if (!form.productCategory) found.productCategory = "Please choose a product.";
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending" || !validate()) return;
    setState("sending");
    setServerError("");
    const result = await sendEnquiry({
      ...form,
      elapsedMs: startedAt.current ? Date.now() - startedAt.current : 0,
    });
    if (result.ok) {
      setState("sent");
      const gtag = (window as unknown as { gtag?: Gtag }).gtag;
      gtag?.("event", "generate_lead", { page: window.location.pathname, product: form.productCategory });
    } else {
      setState("failed");
      setServerError(result.error);
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-card border border-line p-6">
        <p className="card-title display">Thank you. Your enquiry is sent.</p>
        <p className="mt-2 text-muted">Our team will call you within 24 hours. Need it sooner? WhatsApp or call us.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={whatsappLink(whatsapp, productName)} className="btn btn-primary">WhatsApp us</a>
          <a href={phoneHref} className="btn btn-outline tabular">{phoneDisplay}</a>
        </div>
      </div>
    );
  }

  const field = "mt-1.5 block w-full finput";
  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-4">
      <div>
        <label htmlFor="enq-name" className="font-semibold">Your name</label>
        <input id="enq-name" name="fullName" autoComplete="name" className={field} value={form.fullName}
          onChange={(e) => set("fullName", e.target.value)} aria-invalid={!!errors.fullName}
          aria-describedby={errors.fullName ? "enq-name-error" : undefined} />
        {errors.fullName && <p id="enq-name-error" className="mt-1 text-[15px] text-brand">{errors.fullName}</p>}
      </div>

      <div>
        <label htmlFor="enq-phone" className="font-semibold">Phone number</label>
        <input id="enq-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={`${field} tabular`}
          value={form.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? "enq-phone-error" : undefined} />
        {errors.phone && <p id="enq-phone-error" className="mt-1 text-[15px] text-brand">{errors.phone}</p>}
      </div>

      <div>
        <label htmlFor="enq-product" className="font-semibold">Product</label>
        <select id="enq-product" name="productCategory" className={field} value={form.productCategory}
          onChange={(e) => set("productCategory", e.target.value)} aria-invalid={!!errors.productCategory}
          aria-describedby={errors.productCategory ? "enq-product-error" : undefined}>
          <option value="">Choose a product</option>
          {ENQUIRY_CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        {errors.productCategory && <p id="enq-product-error" className="mt-1 text-[15px] text-brand">{errors.productCategory}</p>}
      </div>

      <div>
        <label htmlFor="enq-message" className="font-semibold">
          What do you need? <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea id="enq-message" name="message" rows={3} maxLength={2000} className={field} value={form.message}
          onChange={(e) => set("message", e.target.value)} placeholder="Model, quantity, city" />
      </div>

      {/* Honeypot: hidden from people, only bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="enq-website">Website</label>
        <input id="enq-website" name="website" tabIndex={-1} autoComplete="off" value={form.website}
          onChange={(e) => set("website", e.target.value)} />
      </div>

      {state === "failed" && (
        <div role="alert" className="text-[15px]">
          <p className="font-semibold text-brand">{serverError}</p>
          <div className="mt-1 flex flex-wrap gap-x-5">
            <a href={whatsappLink(whatsapp, productName)} className="py-1 font-semibold text-brand hover:underline">
              Send it on WhatsApp instead →
            </a>
            <a href={phoneHref} className="py-1 font-semibold text-brand hover:underline tabular">
              Call {phoneDisplay}
            </a>
          </div>
        </div>
      )}

      <div>
        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={state === "sending"}>
          {state === "sending" ? "Sending..." : "Send enquiry"}
        </button>
        {slow && (
          <p role="status" className="mt-2 text-[15px] font-semibold">Still sending, please wait…</p>
        )}
        <p className="mt-2 text-[14px] text-muted">We reply within 24 hours. We never share your number.</p>
      </div>
    </form>
  );
}
