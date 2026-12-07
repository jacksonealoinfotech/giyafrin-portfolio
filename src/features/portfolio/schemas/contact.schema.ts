import { z } from 'zod';

import { budgetOptions, services } from '../data/content';

export const projectTypeOptions = [...services.map((service) => service.title), 'Something else'] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80, 'That name is a little long.'),
  email: z.string().trim().min(1, 'Please enter your email.').pipe(z.email('Please enter a valid email address.')),
  projectType: z
    .string()
    .min(1, 'Choose the type of project.')
    .refine((value) => (projectTypeOptions as readonly string[]).includes(value), 'Choose the type of project.'),
  budget: z.enum(budgetOptions, { error: 'Pick a budget range.' }),
  details: z
    .string()
    .trim()
    .min(20, 'Tell me a little more — at least 20 characters.')
    .max(2000, 'Please keep it under 2000 characters.'),
  /** Honeypot: real people never see or fill this field. */
  company: z.string().max(0).optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
export type ContactFormInput = z.input<typeof contactSchema>;
