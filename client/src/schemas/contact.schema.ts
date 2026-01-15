/**
 * Contact Zod Schema
 *
 * NOTE: This file is a MANUAL placeholder.
 * In the real proto-form implementation, this would be AUTO-GENERATED from:
 *   proto/crm/contact.proto
 *
 * The generated schema would include all buf.validate rules automatically.
 */

import { z } from 'zod'

// Enums (would be generated from proto enums)
export const ContactStatusSchema = z.enum([
  'CONTACT_STATUS_UNSPECIFIED',
  'CONTACT_STATUS_LEAD',
  'CONTACT_STATUS_PROSPECT',
  'CONTACT_STATUS_CUSTOMER',
  'CONTACT_STATUS_CHURNED',
])

export const ContactSourceSchema = z.enum([
  'CONTACT_SOURCE_UNSPECIFIED',
  'CONTACT_SOURCE_WEBSITE',
  'CONTACT_SOURCE_REFERRAL',
  'CONTACT_SOURCE_ADVERTISEMENT',
  'CONTACT_SOURCE_COLD_OUTREACH',
  'CONTACT_SOURCE_EVENT',
  'CONTACT_SOURCE_OTHER',
])

// Address schema (from common/types.proto)
export const AddressSchema = z.object({
  street: z.string().max(200).optional(),
  city: z.string().min(1).max(100), // required in proto
  state: z.string().max(100).optional(),
  postalCode: z
    .string()
    .regex(/^[0-9]{5}(-[0-9]{4})?$/, 'Invalid ZIP code format')
    .optional()
    .or(z.literal('')),
  country: z
    .enum(['US', 'CA', 'UK', 'DE', 'FR', 'IN', 'JP', 'AU'])
    .optional(),
})

// Form-friendly address (all optional for partial editing)
export const AddressFormSchema = AddressSchema.partial()

// Contact schema (strict, matches proto exactly)
export const ContactSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number')
    .optional()
    .nullable(),
  company: z.string().max(200).optional().nullable(),
  website: z.string().url().optional().nullable(),
  tags: z
    .array(z.string().min(1).max(50))
    .max(10)
    .refine((items) => new Set(items).size === items.length, {
      message: 'Tags must be unique',
    }),
  status: ContactStatusSchema,
  source: ContactSourceSchema,
  billingAddress: AddressSchema.optional().nullable(),
  shippingAddress: AddressSchema.optional().nullable(),
  customFields: z.record(
    z.string().min(1).max(50).regex(/^[a-z_][a-z0-9_]*$/),
    z.string().max(500)
  ).optional(),
  notes: z.string().max(5000).optional().nullable(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

// CreateContactRequest schema (form input)
export const CreateContactRequestSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number format')
    .optional()
    .or(z.literal('')),
  company: z.string().max(200).optional(),
  website: z
    .string()
    .url('Invalid URL')
    .optional()
    .or(z.literal('')),
  tags: z.array(z.string()).max(10).default([]),
  status: ContactStatusSchema.default('CONTACT_STATUS_LEAD'),
  source: ContactSourceSchema.default('CONTACT_SOURCE_UNSPECIFIED'),
  billingAddress: AddressFormSchema.optional(),
  shippingAddress: AddressFormSchema.optional(),
  customFields: z.record(z.string(), z.string()).optional(),
  notes: z.string().max(5000).optional(),
})

// Form type inference
export type CreateContactRequest = z.infer<typeof CreateContactRequestSchema>
export type Contact = z.infer<typeof ContactSchema>
export type ContactStatus = z.infer<typeof ContactStatusSchema>
export type ContactSource = z.infer<typeof ContactSourceSchema>
export type Address = z.infer<typeof AddressSchema>

// UI helpers for enums
export const contactStatusLabels: Record<ContactStatus, string> = {
  CONTACT_STATUS_UNSPECIFIED: 'Not Set',
  CONTACT_STATUS_LEAD: 'Lead',
  CONTACT_STATUS_PROSPECT: 'Prospect',
  CONTACT_STATUS_CUSTOMER: 'Customer',
  CONTACT_STATUS_CHURNED: 'Churned',
}

export const contactSourceLabels: Record<ContactSource, string> = {
  CONTACT_SOURCE_UNSPECIFIED: 'Not Set',
  CONTACT_SOURCE_WEBSITE: 'Website',
  CONTACT_SOURCE_REFERRAL: 'Referral',
  CONTACT_SOURCE_ADVERTISEMENT: 'Advertisement',
  CONTACT_SOURCE_COLD_OUTREACH: 'Cold Outreach',
  CONTACT_SOURCE_EVENT: 'Event',
  CONTACT_SOURCE_OTHER: 'Other',
}
