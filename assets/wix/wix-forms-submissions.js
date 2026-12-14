import { wixApiRequest } from "./wix-client.js";
import { normalizePhone } from "./wix-forms.js";
import { targetOf, inputTypeOf, isMulti, isFile, isAddress, addressPartsOf, validationOf } from "./wix-form-schema-utils.js";

/**
 * Wix Forms — the SUBMISSION: turn the form's values into the shape the API expects, create the
 * submission, and map the server's per-field violations back onto controls. Same plain anonymous
 * visitor token as the schema read in `wix-forms.js` — no SDK, no backend, no elevate.
 *
 * Submit values: https://dev.wix.com/docs/api-reference/crm/forms/form-submissions/about-submission-values.md
 * Create:        https://dev.wix.com/docs/api-reference/crm/forms/form-submissions/create-submission.md
 */

/**
 * Submission statuses that mean the submission EXISTS — show the thank-you.
 */
export const SUBMITTED_OK = new Set(["CONFIRMED", "PENDING", "PAYMENT_WAITING"]);

export async function getMediaUploadUrl(formId, filename, mimeType) {
  const res = await wixApiRequest("/form-submission-service/v4/submissions/media-upload-url", {
    method: "POST",
    body: { formId, filename, mimeType },
  });
  if (!res?.uploadUrl) throw new Error(`Could not get an upload URL for "${filename}".`);
  return res.uploadUrl;
}

export async function uploadSubmissionFile(formId, file) {
  const mimeType = file.type || "application/octet-stream";
  const uploadUrl = await getMediaUploadUrl(formId, file.name, mimeType);
  const res = await fetch(`${uploadUrl}?filename=${encodeURIComponent(file.name)}`, {
    method: "PUT",
    headers: { "Content-Type": mimeType },
    body: file,
  });
  if (!res.ok) {
    throw new Error(`Could not upload "${file.name}" (${res.status}). Check its size and file type.`);
  }
  return uploadUrl;
}

export async function uploadFormFiles(formId, fields, values) {
  const next = { ...values };
  for (const field of fields) {
    if (!isFile(field)) continue;
    const target = targetOf(field);
    const picked = [].concat(values[target] ?? []).filter((f) => f instanceof File);
    const uploaded = [];
    for (const file of picked) uploaded.push(await uploadSubmissionFile(formId, file));
    next[target] = uploaded;
  }
  return next;
}

export function toSubmissionValues(fields, values) {
  const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";
  const out = {};
  for (const field of fields) {
    const target = targetOf(field);
    const raw = values?.[target];

    if (isAddress(field)) {
      const parts = {};
      for (const { sub } of addressPartsOf(field)) {
        if (filled(raw?.[sub])) parts[sub] = String(raw[sub]).trim();
      }
      if (Object.keys(parts).length) out[target] = parts;
      continue;
    }

    if (isMulti(field)) {
      const picked = (Array.isArray(raw) ? raw : []).filter(filled);
      if (picked.length) out[target] = picked;
      continue;
    }

    if (isFile(field)) {
      const urls = [].concat(raw ?? []).filter((v) => typeof v === "string" && v);
      if (urls.length) out[target] = urls.length === 1 ? urls[0] : urls;
      continue;
    }

    if (!filled(raw)) continue;
    const value = typeof raw === "string" ? raw.trim() : raw;
    out[target] =
      inputTypeOf(field) === "NUMBER" ? Number(value) :
      validationOf(field).format === "PHONE" ? normalizePhone(value) : value;
  }
  return out;
}

export async function createSubmission(formId, values) {
  const res = await wixApiRequest("/form-submission-service/v4/submissions", {
    method: "POST",
    body: { submission: { formId, submissions: values } },
  });
  const submission = res?.submission;
  if (!submission?.id) throw new Error("Submission failed (no submission returned).");
  if (!SUBMITTED_OK.has(submission.status)) {
    throw new Error(
      `Submission status is "${submission.status}" — not one of the statuses that mean the ` +
        `submission was created (${[...SUBMITTED_OK].join(", ")}), so don't show a success state.`,
    );
  }
  return { id: submission.id, status: submission.status };
}

export function submissionViolations(err) {
  const violations =
    err?.body?.details?.validationError?.fieldViolations ??
    err?.details?.validationError?.fieldViolations ??
    [];
  return violations
    .flatMap((violation) => violation.data?.errors ?? [violation])
    .filter((entry) => entry?.errorPath);
}