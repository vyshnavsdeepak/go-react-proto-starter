import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '@/hooks/useApi'
import {
  CreateDealRequestSchema,
  CreateDealRequest,
  DealStageSchema,
  DealPrioritySchema,
  CurrencySchema,
  dealStageLabels,
  dealPriorityLabels,
  stageProbabilityDefaults,
  formToCreateDealPayload,
} from '@/schemas/deal.schema'

export default function DealFormPage() {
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
  } = useForm<CreateDealRequest>({
    resolver: zodResolver(CreateDealRequestSchema),
    defaultValues: {
      contactId: '',
      title: '',
      valueDollars: 0,
      currency: 'USD',
      stage: 'DEAL_STAGE_QUALIFICATION',
      priority: 'DEAL_PRIORITY_MEDIUM',
      probability: 10,
      products: [
        {
          name: '',
          quantity: 1,
          unitPriceCents: 0,
          discountPercent: 0,
        },
      ],
      competitors: [],
      notes: '',
    },
  })

  // Products field array
  const {
    fields: productFields,
    append: appendProduct,
    remove: removeProduct,
  } = useFieldArray({
    control,
    name: 'products',
  })

  // Auto-update probability when stage changes
  const stage = watch('stage')
  const handleStageChange = (newStage: string) => {
    setValue('stage', newStage as any)
    setValue('probability', stageProbabilityDefaults[newStage as keyof typeof stageProbabilityDefaults] ?? 0)
  }

  const mutation = useMutation({
    mutationFn: (data: CreateDealRequest) => {
      const payload = formToCreateDealPayload(data)
      return isEdit ? api.deals.update(id!, payload) : api.deals.create(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] })
      navigate('/deals')
    },
  })

  const onSubmit = (data: CreateDealRequest) => {
    mutation.mutate(data)
  }

  // Show close reason field for closed stages
  const isClosed =
    stage === 'DEAL_STAGE_CLOSED_WON' || stage === 'DEAL_STAGE_CLOSED_LOST'

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? 'Edit Deal' : 'New Deal'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white shadow rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-medium">Deal Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contact ID *
            </label>
            <input
              {...register('contactId')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              placeholder="UUID of associated contact"
            />
            {errors.contactId && (
              <p className="mt-1 text-sm text-red-600">
                {errors.contactId.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Title *
            </label>
            <input
              {...register('title')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              placeholder="Enterprise Software License"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Value ($)
              </label>
              <input
                {...register('valueDollars')}
                type="number"
                step="0.01"
                min="0"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              />
              {errors.valueDollars && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.valueDollars.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Currency
              </label>
              <select
                {...register('currency')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              >
                {CurrencySchema.options.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Stage
              </label>
              <select
                {...register('stage')}
                onChange={(e) => handleStageChange(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              >
                {DealStageSchema.options.map((s) => (
                  <option key={s} value={s}>
                    {dealStageLabels[s]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Priority
              </label>
              <select
                {...register('priority')}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              >
                {DealPrioritySchema.options.map((p) => (
                  <option key={p} value={p}>
                    {dealPriorityLabels[p]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Probability (0-100%)
              </label>
              <input
                {...register('probability')}
                type="number"
                min="0"
                max="100"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
              />
              {errors.probability && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.probability.message}
                </p>
              )}
            </div>
          </div>

          {isClosed && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Close Reason *
              </label>
              <textarea
                {...register('closeReason')}
                rows={2}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                placeholder="Reason for closing this deal..."
              />
              {errors.closeReason && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.closeReason.message}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Products (Field Array) */}
        <div className="bg-white shadow rounded-lg p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Products (min 1 required)</h2>
            <button
              type="button"
              onClick={() =>
                appendProduct({
                  name: '',
                  quantity: 1,
                  unitPriceCents: 0,
                  discountPercent: 0,
                })
              }
              className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200"
            >
              + Add Product
            </button>
          </div>

          {errors.products?.root && (
            <p className="text-sm text-red-600">{errors.products.root.message}</p>
          )}

          {productFields.map((field, index) => (
            <div
              key={field.id}
              className="border rounded-lg p-4 space-y-3 relative"
            >
              {productFields.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeProduct(index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Product Name *
                  </label>
                  <input
                    {...register(`products.${index}.name`)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                  />
                  {errors.products?.[index]?.name && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.products[index]?.name?.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    SKU
                  </label>
                  <input
                    {...register(`products.${index}.sku`)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                    placeholder="ABC-123"
                  />
                  {errors.products?.[index]?.sku && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.products[index]?.sku?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Quantity
                  </label>
                  <input
                    {...register(`products.${index}.quantity`)}
                    type="number"
                    min="1"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Unit Price (cents)
                  </label>
                  <input
                    {...register(`products.${index}.unitPriceCents`)}
                    type="number"
                    min="0"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Discount %
                  </label>
                  <input
                    {...register(`products.${index}.discountPercent`)}
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Notes */}
        <div className="bg-white shadow rounded-lg p-6">
          <label className="block text-sm font-medium text-gray-700">
            Notes
          </label>
          <textarea
            {...register('notes')}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/deals')}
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
