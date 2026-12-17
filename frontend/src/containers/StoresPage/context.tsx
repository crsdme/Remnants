import type { StoreDTO } from '@remnant/shared'
import type { ReactNode } from 'react'

import type { Resolver, UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'

import {
  useStoreCreate,
  useStoreEdit,
  useStoreRemove,
} from '@/api/hooks'

interface StoreContextType {
  selectedStore: StoreDTO | undefined
  isModalOpen: boolean
  isLoading: boolean
  isEdit: boolean
  form: UseFormReturn<StoreFormValues>
  openModal: (store?: StoreDTO) => void
  closeModal: () => void
  submitStoreForm: (params: StoreFormValues) => void
  removeStores: (params: { ids: string[] }) => void
}

const StoreContext = createContext<StoreContextType | undefined>(undefined)

interface StoreFormValues {
  names: Record<string, string>
  priority: number
  active: boolean
  warehouseIds: string[]
  cashregisterIds: string[]
  siteIds: string[]
  expenseCategoryIds: string[]
  deliveryServiceIds: string[]
  orderSourceIds: string[]
  orderStatusIds: string[]
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [selectedStore, setSelectedStore] = useState<StoreDTO | undefined>(undefined)

  const { t } = useTranslation()

  const formSchema = useMemo(() => createStoreFormSchema(t), [t])

  const form = useForm<StoreFormValues>({
    resolver: zodResolver(formSchema) as Resolver<StoreFormValues>,
    defaultValues: getStoreFormValues(),
  })

  const queryClient = useQueryClient()

  const closeModal = () => {
    if (!isModalOpen)
      return
    setIsModalOpen(false)
    setIsEdit(false)
    setSelectedStore(undefined)
    form.reset()
  }

  const openModal = (store?: StoreDTO) => {
    setIsModalOpen(true)
    setIsEdit(!!store)
    setSelectedStore(store)
    form.reset(getStoreFormValues(store))
  }

  const useMutateCreateStore = useStoreCreate({
    options: {
      onSuccess: ({ data }) => {
        closeModal()
        void queryClient.invalidateQueries({ queryKey: ['stores'] })
        toast.success(t(`response.title.${data.code}`), { description: `${t(`response.description.${data.code}`)} ${data.description || ''}` })
      },
      onError: ({ response }) => {
        const error = response.data.error
        closeModal()
        toast.error(t(`error.title.${error.code}`), { description: `${t(`error.description.${error.code}`)} ${error.description || ''}` })
      },
    },
  })

  const useMutateEditStore = useStoreEdit({
    options: {
      onSuccess: ({ data }) => {
        closeModal()
        void queryClient.invalidateQueries({ queryKey: ['stores'] })
        toast.success(t(`response.title.${data.code}`), { description: `${t(`response.description.${data.code}`)} ${data.description || ''}` })
      },
      onError: ({ response }) => {
        const error = response.data.error
        closeModal()
        toast.error(t(`error.title.${error.code}`), { description: `${t(`error.description.${error.code}`)} ${error.description || ''}` })
      },
    },
  })

  const useMutateRemoveStore = useStoreRemove({
    options: {
      onSuccess: ({ data }) => {
        void queryClient.invalidateQueries({ queryKey: ['stores'] })
        toast.success(t(`response.title.${data.code}`), { description: `${t(`response.description.${data.code}`)} ${data.description || ''}` })
      },
      onError: ({ response }) => {
        const error = response.data.error
        toast.error(t(`error.title.${error.code}`), { description: `${t(`error.description.${error.code}`)} ${error.description || ''}` })
      },
    },
  })

  const removeStores = (params: { ids: string[] }) => {
    useMutateRemoveStore.mutate(params)
  }

  const submitStoreForm = (params: StoreFormValues) => {
    if (!selectedStore || !isEdit)
      return useMutateCreateStore.mutate(params)

    return useMutateEditStore.mutate({ ...params, id: selectedStore.id })
  }

  const isLoading = useMutateCreateStore.isPending || useMutateEditStore.isPending || useMutateRemoveStore.isPending

  const value: StoreContextType = useMemo(
    () => ({
      selectedStore,
      isModalOpen,
      isLoading,
      isEdit,
      form,
      openModal,
      closeModal,
      submitStoreForm,
      removeStores,
    }),
    [selectedStore, isModalOpen, isLoading, isEdit, form],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStoreContext(): StoreContextType {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStoreContext - StoreContext')
  }
  return context
}

function createStoreFormSchema(t: (key: string, options?: Record<string, unknown>) => string) {
  return z.object({
    names: z.record(z.string({ required_error: t('form.errors.required') }).min(3, { message: t('form.errors.min_length', { count: 3 }) }).trim()),
    priority: z.number().default(0),
    active: z.boolean().default(true),
    warehouseIds: z.array(z.string()).default([]),
    cashregisterIds: z.array(z.string()).default([]),
    siteIds: z.array(z.string()).default([]),
    expenseCategoryIds: z.array(z.string()).default([]),
    deliveryServiceIds: z.array(z.string()).default([]),
    orderSourceIds: z.array(z.string()).default([]),
    orderStatusIds: z.array(z.string()).default([]),
  })
}

function getStoreFormValues(store?: StoreDTO): StoreFormValues {
  if (!store) {
    return {
      names: {},
      priority: 0,
      active: true,
      warehouseIds: [],
      cashregisterIds: [],
      siteIds: [],
      expenseCategoryIds: [],
      deliveryServiceIds: [],
      orderSourceIds: [],
      orderStatusIds: [],
    }
  }
  return {
    names: { ...store.names },
    priority: store.priority,
    active: store.active,
    warehouseIds: [...store.warehouseIds],
    cashregisterIds: [...store.cashregisterIds],
    siteIds: [...(store.siteIds ?? [])],
    expenseCategoryIds: [...(store.expenseCategoryIds ?? [])],
    deliveryServiceIds: [...(store.deliveryServiceIds ?? [])],
    orderSourceIds: [...(store.orderSourceIds ?? [])],
    orderStatusIds: [...(store.orderStatusIds ?? [])],
  }
}
