import { wixApiRequest } from "./wix-client.js";

/**
 * Wix Forms — the form SCHEMA: read a form on the plain anonymous visitor token.
 * Form object: https://dev.wix.com/docs/api-reference/crm/forms/form-schemas/form-object.md
 */

/** The Wix Forms app namespace. Every form this vertical touches lives here. */
export const FORMS_NAMESPACE = "wix.form_app.form";

export async function getForm(formId) {
  const res = await wixApiRequest(`/form-schema-service/v4/forms/${encodeURIComponent(formId)}`, {
    method: "GET",
  });
  const form = res?.form;
  if (!form) throw new Error(`Form "${formId}" not found.`);
  return form;
}

export async function listForms({ formIds, namespace = FORMS_NAMESPACE } = {}) {
  const res = await wixApiRequest("/form-schema-service/v4/forms", {
    method: "GET",
    query: { namespace, ...(formIds?.length ? { formIds } : {}) },
  });
  return res?.forms ?? [];
}

export const PHONE_EXAMPLE = {
  US: "+1 201 555 0123", CA: "+1 416 555 0123",
  GB: "+44 7700 900123",
  IE: "+353 20 910 0001",
  AU: "+61 491 570 006",
  FR: "+33 1 99 00 00 01",
  DE: "+49 30 23125 000",
  SE: "+46 70 174 06 05",
  KR: "+82 2 540 0000",
};

export let SITE_COUNTRY = "US";
export function setSiteCountry(code) {
  if (code) SITE_COUNTRY = code.toUpperCase();
}

export function phoneExample(country) {
  return PHONE_EXAMPLE[country ?? SITE_COUNTRY] ?? PHONE_EXAMPLE[SITE_COUNTRY] ?? PHONE_EXAMPLE.US;
}

export const normalizePhone = (v) => String(v ?? "").replace(/[\s()\-.]/g, "");