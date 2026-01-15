import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '@/hooks/useApi'
import {
  CreateActivityRequestSchema,
  CreateActivityRequest,
  CallOutcomeSchema,
  CallDirectionSchema,
  MeetingTypeSchema,
  callOutcomeLabels,
  meetingTypeLabels,
  formToActivityPayload,
} from '@/schemas/activity.schema'

export default function ActivityFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = Boolean(id)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<CreateActivityRequest>({
    resolver: zodResolver(CreateActivityRequestSchema),
    defaultValues: {
      contactId: '',
      dealId: null,
      activityType: {
        type: 'note',
        content: '',
        isPinned: false,
      },
    },
  })

  const activityType = watch('activityType.type')

  // Email recipients field array
  const {
    fields: toEmailFields,
    append: appendToEmail,
    remove: removeToEmail,
  } = useFieldArray({
    control,
    name: 'activityType.toEmails' as any,
  })

  // Meeting attendees field array
  const {
    fields: attendeeFields,
    append: appendAttendee,
    remove: removeAttendee,
  } = useFieldArray({
    control,
    name: 'activityType.attendeeEmails' as any,
  })

  const mutation = useMutation({
    mutationFn: (data: CreateActivityRequest) => {
      const payload = formToActivityPayload(data)
      return isEdit
        ? api.activities.update(id!, payload)
        : api.activities.create(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] })
      navigate('/activities')
    },
  })

  const onSubmit = (data: CreateActivityRequest) => {
    mutation.mutate(data)
  }

  const handleTypeChange = (newType: string) => {
    // Reset activity type with defaults for the new type
    switch (newType) {
      case 'call':
        setValue('activityType', {
          type: 'call',
          durationSeconds: 0,
          direction: 'CALL_DIRECTION_OUTBOUND',
          outcome: 'CALL_OUTCOME_UNSPECIFIED',
          phoneNumber: '',
          summary: '',
        })
        break
      case 'email':
        setValue('activityType', {
          type: 'email',
          subject: '',
          body: '',
          toEmails: [''],
          ccEmails: [],
          bccEmails: [],
        })
        break
      case 'meeting':
        setValue('activityType', {
          type: 'meeting',
          title: '',
          meetingType: 'MEETING_TYPE_VIDEO_CALL',
          location: '',
          meetingUrl: '',
          attendeeEmails: [''],
          scheduledAt: '',
          durationMinutes: 30,
          agenda: '',
          notes: '',
        })
        break
      case 'note':
        setValue('activityType', {
          type: 'note',
          content: '',
          isPinned: false,
        })
        break
      case 'task':
        setValue('activityType', {
          type: 'task',
          title: '',
          description: '',
          dueAt: '',
          priority: 3,
          isCompleted: false,
        })
        break
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? 'Edit Activity' : 'Log Activity'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Contact & Deal */}
        <div className="bg-white shadow rounded-lg p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contact ID *
            </label>
            <input
              {...register('contactId')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
              placeholder="UUID of contact"
            />
            {errors.contactId && (
              <p className="mt-1 text-sm text-red-600">
                {errors.contactId.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Deal ID (optional)
            </label>
            <input
              {...register('dealId')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
              placeholder="UUID of related deal"
            />
          </div>
        </div>

        {/* Activity Type Selector (demonstrates oneof) */}
        <div className="bg-white shadow rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-medium">Activity Type</h2>
          <p className="text-sm text-gray-500">
            Select exactly one activity type (proto oneof)
          </p>

          <div className="flex gap-2">
            {(['call', 'email', 'meeting', 'note', 'task'] as const).map(
              (type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTypeChange(type)}
                  className={`px-4 py-2 rounded-md ${
                    activityType === type
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              )
            )}
          </div>

          {/* Type-specific fields */}
          <div className="border-t pt-4 mt-4">
            {/* Call Fields */}
            {activityType === 'call' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Direction
                    </label>
                    <select
                      {...register('activityType.direction' as any)}
                      className="mt-1 block w-full rounded-md border p-2"
                    >
                      {CallDirectionSchema.options.map((d) => (
                        <option key={d} value={d}>
                          {d.replace('CALL_DIRECTION_', '')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Outcome
                    </label>
                    <select
                      {...register('activityType.outcome' as any)}
                      className="mt-1 block w-full rounded-md border p-2"
                    >
                      {CallOutcomeSchema.options.map((o) => (
                        <option key={o} value={o}>
                          {callOutcomeLabels[o]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Duration (seconds)
                  </label>
                  <input
                    {...register('activityType.durationSeconds' as any)}
                    type="number"
                    min="0"
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Summary
                  </label>
                  <textarea
                    {...register('activityType.summary' as any)}
                    rows={3}
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
              </div>
            )}

            {/* Email Fields */}
            {activityType === 'email' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Subject *
                  </label>
                  <input
                    {...register('activityType.subject' as any)}
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    To (at least one) *
                  </label>
                  <input
                    {...register('activityType.toEmails.0' as any)}
                    type="email"
                    className="mt-1 block w-full rounded-md border p-2"
                    placeholder="recipient@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Body
                  </label>
                  <textarea
                    {...register('activityType.body' as any)}
                    rows={5}
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
              </div>
            )}

            {/* Meeting Fields */}
            {activityType === 'meeting' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Title *
                  </label>
                  <input
                    {...register('activityType.title' as any)}
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Type
                    </label>
                    <select
                      {...register('activityType.meetingType' as any)}
                      className="mt-1 block w-full rounded-md border p-2"
                    >
                      {MeetingTypeSchema.options.map((t) => (
                        <option key={t} value={t}>
                          {meetingTypeLabels[t]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Duration (minutes)
                    </label>
                    <input
                      {...register('activityType.durationMinutes' as any)}
                      type="number"
                      min="1"
                      className="mt-1 block w-full rounded-md border p-2"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Scheduled At *
                  </label>
                  <input
                    {...register('activityType.scheduledAt' as any)}
                    type="datetime-local"
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Attendees (at least one) *
                  </label>
                  <input
                    {...register('activityType.attendeeEmails.0' as any)}
                    type="email"
                    className="mt-1 block w-full rounded-md border p-2"
                    placeholder="attendee@example.com"
                  />
                </div>
              </div>
            )}

            {/* Note Fields */}
            {activityType === 'note' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Content *
                  </label>
                  <textarea
                    {...register('activityType.content' as any)}
                    rows={5}
                    className="mt-1 block w-full rounded-md border p-2"
                    placeholder="Write your note..."
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    {...register('activityType.isPinned' as any)}
                    type="checkbox"
                    className="rounded border-gray-300"
                  />
                  <label className="text-sm text-gray-700">Pin this note</label>
                </div>
              </div>
            )}

            {/* Task Fields */}
            {activityType === 'task' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Title *
                  </label>
                  <input
                    {...register('activityType.title' as any)}
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Due Date *
                  </label>
                  <input
                    {...register('activityType.dueAt' as any)}
                    type="datetime-local"
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Priority (1-5)
                  </label>
                  <input
                    {...register('activityType.priority' as any)}
                    type="number"
                    min="1"
                    max="5"
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    {...register('activityType.description' as any)}
                    rows={3}
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/activities')}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
        </div>

        {mutation.error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-md">
            {(mutation.error as any).message ?? 'An error occurred'}
          </div>
        )}
      </form>
    </div>
  )
}
