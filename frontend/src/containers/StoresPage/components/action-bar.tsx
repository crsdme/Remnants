import { Plus } from 'lucide-react'

import { useTranslation } from 'react-i18next'
import { Button, Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui'
import { useAuthContext } from '@/contexts'
import { hasPermission } from '@/utils/helpers/permission'
import { useStoreContext } from '../context'

import { StoreForm } from './form'

export function ActionBar() {
  const { t } = useTranslation()
  const { isModalOpen, isLoading, openModal, isEdit, closeModal } = useStoreContext()
  const { permissions } = useAuthContext()
  const canCreate = hasPermission(permissions, 'store.create')
  const canOpenForm = canCreate || hasPermission(permissions, 'store.edit')

  return (
    <div className="flex items-center justify-between flex-wrap gap-2">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{t('page.stores.title')}</h2>
        <p className="text-muted-foreground">{t('page.stores.description')}</p>
      </div>
      <div className="flex items-center flex-wrap gap-2">
        {canOpenForm && (
          <Sheet open={isModalOpen} onOpenChange={() => closeModal()}>
            {canCreate && (
              <SheetTrigger asChild>
                <Button
                  onClick={() => openModal()}
                  disabled={isLoading}
                >
                  <Plus />
                  {t('page.stores.button.create')}
                </Button>
              </SheetTrigger>
            )}
            <SheetContent className="sm:max-w-xl w-full overflow-y-auto" side="right">
              <SheetHeader>
                <SheetTitle>
                  {t(`page.stores.form.title.${isEdit ? 'edit' : 'create'}`)}
                </SheetTitle>
                <SheetDescription>
                  {t(`page.stores.form.description.${isEdit ? 'edit' : 'create'}`)}
                </SheetDescription>
              </SheetHeader>
              <div className="w-full px-4">
                <StoreForm />
              </div>
            </SheetContent>
          </Sheet>
        )}
      </div>
    </div>
  )
}
