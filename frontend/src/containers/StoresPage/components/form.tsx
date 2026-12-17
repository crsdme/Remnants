import {
  useCashregisterOptions,
  useDeliveryServiceOptions,
  useExpenseCategoryOptions,
  useLanguageQuery,
  useOrderSourceOptions,
  useOrderStatusOptions,
  useSiteOptions,
  useWarehouseOptions,
} from '@/api/hooks'
import { AsyncSelectNew } from '@/components/AsyncSelectNew'
import {
  Button,
  Checkbox,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@/components/ui'
import { useLocale } from '@/utils/hooks'
import { useStoreContext } from '../context'

export function StoreForm() {
  const { t, language } = useLocale()
  const { isLoading, form, closeModal, submitStoreForm } = useStoreContext()
  const loadWarehouseOptions = useWarehouseOptions()
  const loadCashregisterOptions = useCashregisterOptions()
  const loadSiteOptions = useSiteOptions()
  const loadExpenseCategoryOptions = useExpenseCategoryOptions()
  const loadDeliveryServiceOptions = useDeliveryServiceOptions()
  const loadOrderSourceOptions = useOrderSourceOptions()
  const loadOrderStatusOptions = useOrderStatusOptions()

  const { languages } = useLanguageQuery(
    { pagination: { full: true } },
    { options: { placeholderData: prevData => prevData } },
  )

  return (
    <Form {...form}>
      <form
        className="w-full space-y-1"
        onSubmit={(e) => { void form.handleSubmit(submitStoreForm)(e) }}
      >
        {languages.map(lang => (
          <FormField
            control={form.control}
            key={lang.code}
            name={`names.${lang.code}`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <p>
                    {t('page.stores.form.names', {
                      language: t(`language.${lang.code}`),
                    })}
                    <span className="text-destructive ml-1">*</span>
                  </p>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t('page.stores.form.names', {
                      language: t(`language.${lang.code}`),
                    })}
                    className="w-full"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.priority')}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder={t('page.stores.form.priority')}
                  className="w-full"
                  {...field}
                  disabled={isLoading}
                  onChange={e => field.onChange(Number(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="warehouseIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.warehouses')}</FormLabel>
              <FormControl>
                <AsyncSelectNew
                  {...field}
                  loadOptions={loadWarehouseOptions}
                  renderOption={e => e.names[language]}
                  getDisplayValue={e => e.names[language]}
                  getOptionValue={e => e.id}
                  disabled={isLoading}
                  clearable
                  multi
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="cashregisterIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.cashregisters')}</FormLabel>
              <FormControl>
                <AsyncSelectNew
                  {...field}
                  loadOptions={loadCashregisterOptions}
                  renderOption={e => e.names[language]}
                  getDisplayValue={e => e.names[language]}
                  getOptionValue={e => e.id}
                  disabled={isLoading}
                  clearable
                  multi
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="siteIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.sites')}</FormLabel>
              <FormControl>
                <AsyncSelectNew
                  {...field}
                  loadOptions={loadSiteOptions}
                  renderOption={e => e.names[language]}
                  getDisplayValue={e => e.names[language]}
                  getOptionValue={e => e.id}
                  disabled={isLoading}
                  clearable
                  multi
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="expenseCategoryIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.expenseCategories')}</FormLabel>
              <FormControl>
                <AsyncSelectNew
                  {...field}
                  loadOptions={loadExpenseCategoryOptions}
                  renderOption={e => e.names[language]}
                  getDisplayValue={e => e.names[language]}
                  getOptionValue={e => e.id}
                  disabled={isLoading}
                  clearable
                  multi
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="deliveryServiceIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.deliveryServices')}</FormLabel>
              <FormControl>
                <AsyncSelectNew
                  {...field}
                  loadOptions={loadDeliveryServiceOptions}
                  renderOption={e => e.names[language]}
                  getDisplayValue={e => e.names[language]}
                  getOptionValue={e => e.id}
                  disabled={isLoading}
                  clearable
                  multi
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="orderSourceIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.orderSources')}</FormLabel>
              <FormControl>
                <AsyncSelectNew
                  {...field}
                  loadOptions={loadOrderSourceOptions}
                  renderOption={e => e.names[language]}
                  getDisplayValue={e => e.names[language]}
                  getOptionValue={e => e.id}
                  disabled={isLoading}
                  clearable
                  multi
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="orderStatusIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('page.stores.form.orderStatuses')}</FormLabel>
              <FormControl>
                <AsyncSelectNew
                  {...field}
                  loadOptions={loadOrderStatusOptions}
                  renderOption={e => e.names[language]}
                  getDisplayValue={e => e.names[language]}
                  getOptionValue={e => e.id}
                  disabled={isLoading}
                  clearable
                  multi
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2 flex-wrap pb-2">
          <FormField
            control={form.control}
            name="active"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-md border p-4 grow">
                <div className="space-y-1">
                  <FormLabel className="text-sm">{t('page.stores.form.active')}</FormLabel>
                  <FormDescription className="text-xs text-muted-foreground">
                    {t('page.stores.form.active.description')}
                  </FormDescription>
                </div>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isLoading}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => closeModal()}
            disabled={isLoading}
          >
            {t('button.cancel')}
          </Button>
          <Button type="submit" disabled={isLoading} loading={isLoading}>
            {t('button.submit')}
          </Button>
        </div>
      </form>
    </Form>
  )
}
