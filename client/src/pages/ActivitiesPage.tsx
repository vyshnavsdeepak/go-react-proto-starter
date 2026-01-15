import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '@/hooks/useApi'
import { activityTypeLabels } from '@/schemas/activity.schema'

export default function ActivitiesPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['activities'],
    queryFn: () => api.activities.list(),
  })

  if (isLoading) {
    return <div className="p-4">Loading activities...</div>
  }

  if (error) {
    return <div className="p-4 text-red-600">Error loading activities</div>
  }

  const activities = (data as any)?.activities ?? []

  const getActivityType = (activity: any): string => {
    if (activity.call) return 'call'
    if (activity.email) return 'email'
    if (activity.meeting) return 'meeting'
    if (activity.note) return 'note'
    if (activity.task) return 'task'
    return 'unknown'
  }

  const getActivitySummary = (activity: any): string => {
    if (activity.call) return `${activity.call.durationSeconds}s call`
    if (activity.email) return activity.email.subject
    if (activity.meeting) return activity.meeting.title
    if (activity.note) return activity.note.content?.slice(0, 50) + '...'
    if (activity.task) return activity.task.title
    return ''
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Activities</h1>
        <Link
          to="/activities/new"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Log Activity
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg divide-y">
        {activities.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No activities yet. Create one to get started.
          </div>
        ) : (
          activities.map((activity: any) => {
            const type = getActivityType(activity)
            return (
              <div key={activity.id} className="p-4 flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    type === 'call'
                      ? 'bg-green-100 text-green-600'
                      : type === 'email'
                      ? 'bg-blue-100 text-blue-600'
                      : type === 'meeting'
                      ? 'bg-purple-100 text-purple-600'
                      : type === 'note'
                      ? 'bg-yellow-100 text-yellow-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {type === 'call' && '📞'}
                  {type === 'email' && '✉️'}
                  {type === 'meeting' && '📅'}
                  {type === 'note' && '📝'}
                  {type === 'task' && '✅'}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {activityTypeLabels[type as keyof typeof activityTypeLabels] ?? type}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {getActivitySummary(activity)}
                  </div>
                </div>

                <Link
                  to={`/activities/${activity.id}`}
                  className="text-indigo-600 hover:text-indigo-900"
                >
                  View
                </Link>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
