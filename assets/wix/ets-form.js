// ETS homepage assessment form -> Wix Forms "Assessment request".
// The page collects the values (keyed by schema target); this module validates nothing new,
// it walks the live schema so only real targets reach the API, then creates the submission.
import { getForm } from "./wix-forms.js";
import { toSubmissionValues, createSubmission, submissionViolations } from "./wix-forms-submissions.js";
import { orderedInputs } from "./wix-form-schema-utils.js";
import { WIX_FORMS } from "./wix-forms.config.js";

const FORM = WIX_FORMS.assessment_request;

export async function submitAssessment(values) {
  const form = await getForm(FORM.formId);
  const fields = orderedInputs(form);
  try {
    return await createSubmission(FORM.formId, toSubmissionValues(fields, values));
  } catch (err) {
    const v = submissionViolations(err);
    if (v.length) console.debug("Wix rejected fields:", v);
    throw err;
  }
}

export const T = FORM.targets;