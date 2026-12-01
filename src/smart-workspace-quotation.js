// Map only existing public service categories to the existing quotation schema.
const quotationServices = Object.freeze({
  'website-development': ['website'],
  'it-support': ['it'],
  security: ['security', 'access'],
  networking: ['networking'],
  'cloud-hosting': ['hosting', 'email'],
  voip: ['voip'],
  'branding-digital': ['graphic', 'digital']
});

export function workspaceQuotationDraft(selectedServices) {
  if (!Array.isArray(selectedServices)) throw new TypeError('Expected a list of service categories');
  const services = [];
  for (const service of selectedServices) {
    if (!Object.hasOwn(quotationServices, service)) throw new RangeError(`Unknown workspace service: ${service}`);
    for (const id of quotationServices[service]) if (!services.includes(id)) services.push(id);
  }
  if (!services.length) throw new RangeError('Select at least one service before requesting a quotation');
  return { version: 2, services, answers: {}, source: 'Website Form', language: 'en' };
}

// The existing form handles review, validation, submission and errors. No
// request is sent by preparing or transferring this draft.
export async function requestWorkspaceQuotation(selectedServices) {
  const draft = workspaceQuotationDraft(selectedServices);
  const { openQuotation } = await import('/chatbot/quotation.mjs?v=20261020-managed1');
  return openQuotation(draft);
}
