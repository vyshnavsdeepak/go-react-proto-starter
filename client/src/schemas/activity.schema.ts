/**
 * Activity Zod Schema
 *
 * NOTE: This file is a MANUAL placeholder.
 * Would be AUTO-GENERATED from proto/crm/activity.proto
 *
 * This demonstrates ONEOF handling - discriminated unions in Zod
 */

import { z } from 'zod'

// Enums
export const CallOutcomeSchema = z.enum([
  'CALL_OUTCOME_UNSPECIFIED',
  'CALL_OUTCOME_CONNECTED',
  'CALL_OUTCOME_VOICEMAIL',
  'CALL_OUTCOME_NO_ANSWER',
  'CALL_OUTCOME_BUSY',
  'CALL_OUTCOME_WRONG_NUMBER',
])

export const CallDirectionSchema = z.enum([
  'CALL_DIRECTION_UNSPECIFIED',
  'CALL_DIRECTION_INBOUND',
  'CALL_DIRECTION_OUTBOUND',
])

export const MeetingTypeSchema = z.enum([
  'MEETING_TYPE_UNSPECIFIED',
  'MEETING_TYPE_IN_PERSON',
  'MEETING_TYPE_VIDEO_CALL',
  'MEETING_TYPE_PHONE_CALL',
])

// Activity type schemas
export const CallActivitySchema = z.object({
  type: z.literal('call'),
  durationSeconds: z.coerce.number().int().min(0).default(0),
  direction: CallDirectionSchema.default('CALL_DIRECTION_OUTBOUND'),
  outcome: CallOutcomeSchema.default('CALL_OUTCOME_UNSPECIFIED'),
  phoneNumber: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/)
    .optional()
    .or(z.literal('')),
  summary: z.string().max(2000).optional(),
})

export const EmailActivitySchema = z.object({
  type: z.literal('email'),
  subject: z.string().min(1, 'Subject is required').max(200),
  body: z.string().max(50000).optional(),
  toEmails: z
    .array(z.string().email('Invalid email'))
    .min(1, 'At least one recipient required')
    .max(50),
  ccEmails: z.array(z.string().email()).max(20).default([]),
  bccEmails: z.array(z.string().email()).max(20).default([]),
})

export const MeetingActivitySchema = z.object({
  type: z.literal('meeting'),
  title: z.string().min(1, 'Title is required').max(200),
  meetingType: MeetingTypeSchema.default('MEETING_TYPE_VIDEO_CALL'),
  location: z.string().max(500).optional(),
  meetingUrl: z.string().url().optional().or(z.literal('')),
  attendeeEmails: z
    .array(z.string().email('Invalid email'))
    .min(1, 'At least one attendee required')
    .max(50),
  scheduledAt: z.string().min(1, 'Scheduled time is required'),
  durationMinutes: z.coerce.number().int().min(1).max(480).default(30),
  agenda: z.string().max(5000).optional(),
  notes: z.string().max(10000).optional(),
})

export const NoteActivitySchema = z.object({
  type: z.literal('note'),
  content: z.string().min(1, 'Content is required').max(10000),
  isPinned: z.boolean().default(false),
})

export const TaskActivitySchema = z.object({
  type: z.literal('task'),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  dueAt: z.string().min(1, 'Due date is required'),
  priority: z.coerce.number().int().min(1).max(5).default(3),
  isCompleted: z.boolean().default(false),
})

// Discriminated union for activity type (proto oneof)
export const ActivityTypeSchema = z.discriminatedUnion('type', [
  CallActivitySchema,
  EmailActivitySchema,
  MeetingActivitySchema,
  NoteActivitySchema,
  TaskActivitySchema,
])

// Full activity schema
export const ActivitySchema = z.object({
  id: z.string().uuid(),
  contactId: z.string().uuid(),
  dealId: z.string().uuid().optional().nullable(),
  activityType: ActivityTypeSchema,
  createdBy: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

// Form schema for creating activity
export const CreateActivityRequestSchema = z.object({
  contactId: z.string().uuid('Please select a contact'),
  dealId: z.string().uuid().optional().nullable(),
  activityType: ActivityTypeSchema,
})

// Types
export type Activity = z.infer<typeof ActivitySchema>
export type ActivityType = z.infer<typeof ActivityTypeSchema>
export type CallActivity = z.infer<typeof CallActivitySchema>
export type EmailActivity = z.infer<typeof EmailActivitySchema>
export type MeetingActivity = z.infer<typeof MeetingActivitySchema>
export type NoteActivity = z.infer<typeof NoteActivitySchema>
export type TaskActivity = z.infer<typeof TaskActivitySchema>
export type CreateActivityRequest = z.infer<typeof CreateActivityRequestSchema>

// UI labels
export const activityTypeLabels = {
  call: 'Phone Call',
  email: 'Email',
  meeting: 'Meeting',
  note: 'Note',
  task: 'Task',
}

export const callOutcomeLabels: Record<
  z.infer<typeof CallOutcomeSchema>,
  string
> = {
  CALL_OUTCOME_UNSPECIFIED: 'Not Set',
  CALL_OUTCOME_CONNECTED: 'Connected',
  CALL_OUTCOME_VOICEMAIL: 'Voicemail',
  CALL_OUTCOME_NO_ANSWER: 'No Answer',
  CALL_OUTCOME_BUSY: 'Busy',
  CALL_OUTCOME_WRONG_NUMBER: 'Wrong Number',
}

export const meetingTypeLabels: Record<
  z.infer<typeof MeetingTypeSchema>,
  string
> = {
  MEETING_TYPE_UNSPECIFIED: 'Not Set',
  MEETING_TYPE_IN_PERSON: 'In Person',
  MEETING_TYPE_VIDEO_CALL: 'Video Call',
  MEETING_TYPE_PHONE_CALL: 'Phone Call',
}

// Transform form to API payload
export function formToActivityPayload(data: CreateActivityRequest) {
  const { activityType, ...rest } = data
  const { type, ...activityData } = activityType

  return {
    ...rest,
    [type]: activityData,
  }
}
