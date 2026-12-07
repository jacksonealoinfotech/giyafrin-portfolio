import { site } from '../data/site';
import type { ContactFormValues } from '../schemas/contact.schema';

export type ContactResult = { channel: 'endpoint' } | { channel: 'email'; mailto: string };

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim();

export function buildMailto(values: ContactFormValues): string {
  const subject = `New project enquiry — ${values.projectType}`;
  const body = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Project type: ${values.projectType}`,
    `Budget: ${values.budget}`,
    '',
    values.details,
  ].join('\n');
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Sends the enquiry.
 * - With `VITE_CONTACT_ENDPOINT` set (e.g. a Formspree, Basin or your own API URL),
 *   the form is POSTed there as JSON.
 * - Without it, the visitor's email app opens with the message pre-filled.
 */
export async function submitContact(values: ContactFormValues): Promise<ContactResult> {
  if (!endpoint) {
    return { channel: 'email', mailto: buildMailto(values) };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => {
    controller.abort();
  }, 15000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: values.name,
        email: values.email,
        projectType: values.projectType,
        budget: values.budget,
        message: values.details,
        _subject: `New project enquiry — ${values.projectType}`,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`The message could not be sent (status ${response.status}).`);
    }
    return { channel: 'endpoint' };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('The request timed out. Please check your connection and try again.', { cause: error });
    }
    throw error instanceof Error ? error : new Error('Something went wrong while sending your message.', { cause: error });
  } finally {
    window.clearTimeout(timeout);
  }
}
