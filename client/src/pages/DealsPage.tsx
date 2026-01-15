import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '@/hooks/useApi'
import { dealStageLabels, dealPriorityLabels } from '@/schemas/deal.schema'

function formatCurrency(cents: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(cents / 100)
}

export default function DealsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api.deals.list(),
  })

  if (isLoading) {
    return <div className="p-4">Loading deals...</div>
  }

  if (error) {
    return <div className="p-4 text-red-600">Error loading deals</div>
  }

  const deals = (data as any)?.deals ?? []
  const stats = (data as any)?.stats

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Deals</h1>
        <Link
          to="/deals/new"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Add Deal
        </Link>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">Total Value</div>
            <div className="text-2xl font-bold">
              {formatCurrency(stats.totalValueCents)}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">Total Deals</div>
            <div className="text-2xl font-bold">{stats.totalDeals}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">Won</div>
            <div className="text-2xl font-bold text-green-600">
              {stats.wonDeals}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">Avg Probability</div>
            <div className="text-2xl font-bold">
              {stats.avgProbability?.toFixed(0)}%
            </div>
          </div>
        </div>
      )}

      {/* Deals Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Deal
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Value
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Stage
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Priority
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Probability
              </th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {deals.map((deal: any) => (
              <tr key={deal.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{deal.title}</div>
                  <div className="text-sm text-gray-500">
                    {deal.products?.length ?? 0} products
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap font-medium">
                  {formatCurrency(deal.valueCents, deal.currency)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      deal.stage === 'DEAL_STAGE_CLOSED_WON'
                        ? 'bg-green-100 text-green-800'
                        : deal.stage === 'DEAL_STAGE_CLOSED_LOST'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {dealStageLabels[deal.stage as keyof typeof dealStageLabels] ?? deal.stage}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      deal.priority === 'DEAL_PRIORITY_URGENT'
                        ? 'bg-red-100 text-red-800'
                        : deal.priority === 'DEAL_PRIORITY_HIGH'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {dealPriorityLabels[deal.priority as keyof typeof dealPriorityLabels] ?? deal.priority}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full"
                        style={{ width: `${deal.probability}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600">
                      {deal.probability}%
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <Link
                    to={`/deals/${deal.id}`}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
