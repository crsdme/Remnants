import { Helmet } from 'react-helmet'
import { useTranslation } from 'react-i18next'

import { ActionBar } from './components/action-bar'
import { DataTable } from './components/data-table'
import { StoreProvider } from './context'

export function StoresPage() {
  const { t } = useTranslation()

  return (
    <>
      <Helmet>
        <title>{t('title.page.stores')}</title>
        <meta name="description" content={t('description.page.stores')} />
      </Helmet>
      <StoreProvider>
        <ActionBar />
        <DataTable />
      </StoreProvider>
    </>
  )
}
