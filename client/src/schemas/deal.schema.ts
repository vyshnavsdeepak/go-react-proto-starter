/**
 * Deal Zod Schema
 *
 * NOTE: This file is a MANUAL placeholder.
 * Would be AUTO-GENERATED from proto/crm/deal.proto
 */

import { z } from 'zod'

// Enums
export const DealStageSchema = z.enum([
  'DEAL_STAGE_UNSPECIFIED',
  'DEAL_STAGE_QUALIFICATION',
  'DEAL_STAGE_NEEDS_ANALYSIS',
  'DEAL_STAGE_PROPOSAL',
  'DEAL_STAGE_NEGOTIATION',
  'DEAL_STAGE_CLOSED_WON',
  'DEAL_STAGE_CLOSED_LOST',
])

export const DealPrioritySchema = z.enum([
  'DEAL_PRIORITY_UNSPECIFIED',
  'DEAL_PRIORITY_LOW',
  'DEAL_PRIORITY_MEDIUM',
  'DEAL_PRIORITY_HIGH',
  'DEAL_PRIORITY_URGENT',
])

export const CurrencySchema = z.enum([
  'USD',
  'EUR',
  'GBP',
  'INR',
  'JPY',
  'CAD',
  'AUD',
])

// Product line item schema
export const ProductSchema = z.object({
  id: z.string().uuid().optional(), // Generated on server
  name: z.string().min(1, 'Product name required').max(200),
  sku: z
    .string()
    .regex(/^[A-Z0-9-]+$/, 'SKU must be uppercase letters, numbers, and dashes')
    .max(50)
    .optional()
    .or(z.literal('')),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
  unitPriceCents: z.coerce.number().int().min(0, 'Price cannot be negative'),
  discountPercent: z.coerce
    .number()
    .min(0, 'Discount cannot be negative')
    .max(100, 'Discount cannot exceed 100%')
    .default(0),
  description: z.string().max(500).optional(),
})

// Deal schema
export const DealSchema = z.object({
  id: z.string().uuid(),
  contactId: z.string().uuid(),
  title: z.string().min(3).max(200),
  valueCents: z.number().int().min(0),
  currency: CurrencySchema,
  stage: DealStageSchema,
  priority: DealPrioritySchema,
  probability: z.number().int().min(0).max(100),
  products: z.array(ProductSchema).min(1),
  expectedCloseDate: z.string().datetime().optional(),
  actualCloseDate: z.string().datetime().optional(),
  closeReason: z.string().max(1000).optional(),
  competitors: z.array(z.string().max(100)).max(10),
  notes: z.string().max(5000).optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

// CreateDealRequest - form input with coercion
export const CreateDealRequestSchema = z
  .object({
    contactId: z.string().uuid('Please select a contact'),
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .max(200),
    // Value in dollars for form input, converted to cents on submit
    valueDollars: z.coerce
      .number()
      .min(0, 'Value cannot be negative')
      .default(0),
    currency: CurrencySchema.default('USD'),
    stage: DealStageSchema.default('DEAL_STAGE_QUALIFICATION'),
    priority: DealPrioritySchema.default('DEAL_PRIORITY_MEDIUM'),
    probability: z.coerce.number().int().min(0).max(100).default(10),
    products: z.array(ProductSchema).min(1, 'At least one product is required'),
    expectedCloseDate: z.string().optional(),
    closeReason: z.string().max(1000).optional(),
    competitors: z.array(z.string()).max(10).default([]),
    notes: z.string().max(5000).optional(),
  })
  .refine(
    (data) => {
      // Cross-field validation: closed deals need a reason
      const isClosed =
        data.stage === 'DEAL_STAGE_CLOSED_WON' ||
        data.stage === 'DEAL_STAGE_CLOSED_LOST'
      if (isClosed && !data.closeReason) {
        return false
      }
      return true
    },
    {
      message: 'Closed deals must have a close reason',
      path: ['closeReason'],
    }
  )

// Types
export type Deal = z.infer<typeof DealSchema>
export type Product = z.infer<typeof ProductSchema>
export type CreateDealRequest = z.infer<typeof CreateDealRequestSchema>
export type DealStage = z.infer<typeof DealStageSchema>
export type DealPriority = z.infer<typeof DealPrioritySchema>
export type Currency = z.infer<typeof CurrencySchema>

// Stage → Probability mapping (defaults)
export const stageProbabilityDefaults: Record<DealStage, number> = {
  DEAL_STAGE_UNSPECIFIED: 0,
  DEAL_STAGE_QUALIFICATION: 10,
  DEAL_STAGE_NEEDS_ANALYSIS: 25,
  DEAL_STAGE_PROPOSAL: 50,
  DEAL_STAGE_NEGOTIATION: 75,
  DEAL_STAGE_CLOSED_WON: 100,
  DEAL_STAGE_CLOSED_LOST: 0,
}

// UI labels
export const dealStageLabels: Record<DealStage, string> = {
  DEAL_STAGE_UNSPECIFIED: 'Not Set',
  DEAL_STAGE_QUALIFICATION: 'Qualification',
  DEAL_STAGE_NEEDS_ANALYSIS: 'Needs Analysis',
  DEAL_STAGE_PROPOSAL: 'Proposal',
  DEAL_STAGE_NEGOTIATION: 'Negotiation',
  DEAL_STAGE_CLOSED_WON: 'Closed Won',
  DEAL_STAGE_CLOSED_LOST: 'Closed Lost',
}

export const dealPriorityLabels: Record<DealPriority, string> = {
  DEAL_PRIORITY_UNSPECIFIED: 'Not Set',
  DEAL_PRIORITY_LOW: 'Low',
  DEAL_PRIORITY_MEDIUM: 'Medium',
  DEAL_PRIORITY_HIGH: 'High',
  DEAL_PRIORITY_URGENT: 'Urgent',
}

// Transform form data to API payload
export function formToCreateDealPayload(data: CreateDealRequest) {
  return {
    ...data,
    valueCents: Math.round(data.valueDollars * 100),
    products: data.products.map((p) => ({
      ...p,
      // Ensure cents conversion if needed
      unitPriceCents: p.unitPriceCents,
    })),
  }
}
