import type { AggregateResult } from '@remnant/shared'
import type { AnyBulkWriteOperation, ClientSession, PipelineStage } from 'mongoose'
import type {
  CreateProductsRepoPayload,
  EditProductsRepoPayload,
  GetProductsIndexRepoPayload,
  GetProductsRepoPayload,
  GetProductsRepoResult,
  ProductDB,
  ProductDBPopulated,
} from '@/types'
import { ProductModel } from '@/models'
import * as CurrencyRepo from '@/repositories/currencies.repo'
import { warehouseStockFromLotsAddFields, warehouseStockFromLotsLookup } from '@/repositories/stock-lot.repo'
import * as ProductStockStatusService from '@/services/product-stock-status.service'
import { buildQuery, buildSortQuery, unwrapAggregate } from '@/utils'
import { toMinorCandidates } from '@/utils/money'

/** Major UI amount → minorPrice values for Mongo `$in`. */
async function toMinorFilterValues(
  amount: number | undefined,
  currencyIds: string[] | undefined,
): Promise<number[] | undefined> {
  if (amount === undefined)
    return undefined

  const scales = currencyIds != null && currencyIds.length > 0
    ? [...new Set((await CurrencyRepo.findByIds(currencyIds)).map(c => c.scale))]
    : await CurrencyRepo.distinctScales()

  // ponytail: cross-scale collisions possible without currency filter
  return toMinorCandidates(amount, scales)
}

export async function list(payload: GetProductsRepoPayload): Promise<GetProductsRepoResult> {
  const {
    current,
    pageSize,
    full,
  } = payload.pagination

  const {
    search,
    ids,
    seq,
    names,
    language,
    price,
    currency,
    purchasePrice,
    purchaseCurrency,
    barcodes,
    categories,
    unit,
    productPropertiesGroup,
    productProperties,
    selectedWarehouse,
    stockStatusId,
    createdAt,
    updatedAt,
  } = payload.filters

  const minorPriceFilter = await toMinorFilterValues(price, currency)
  const minorPurchasePriceFilter = await toMinorFilterValues(purchasePrice, purchaseCurrency)

  let scopedIds = ids
  if (stockStatusId !== undefined && selectedWarehouse !== undefined) {
    const matchedProductIds = await ProductStockStatusService.listProductIdsMatchingStatus({
      warehouseId: selectedWarehouse,
      stockStatusId,
    })

    if (scopedIds !== undefined && scopedIds.length > 0) {
      const scopedSet = new Set(scopedIds)
      scopedIds = matchedProductIds.filter(id => scopedSet.has(id))
    }
    else {
      scopedIds = matchedProductIds
    }
  }

  const query = buildQuery({
    filters: {
      _id: scopedIds,
      seq,
      names,
      price: minorPriceFilter,
      purchasePrice: minorPurchasePriceFilter,
      barcodes,
      categories,
      unit,
      productPropertiesGroup,
      productProperties,
      createdAt,
      updatedAt,
      currency,
      purchaseCurrency,
    },
    rules: {
      _id: { type: 'array' },
      seq: { type: 'exact' },
      names: { type: 'string', langAware: true },
      price: { type: 'array', field: 'minorPrice' },
      purchasePrice: { type: 'array', field: 'minorPurchasePrice' },
      currency: { type: 'array', field: 'currencyId' },
      purchaseCurrency: { type: 'array', field: 'purchaseCurrencyId' },
      barcodes: { type: 'string', field: 'barcodeIds' },
      categories: { type: 'array', field: 'categoryIds' },
      unit: { type: 'array', field: 'unitId' },
      productPropertiesGroup: { type: 'array', field: 'productPropertiesGroupId' },
      productProperties: { type: 'array' },
      createdAt: { type: 'dateRange' },
      updatedAt: { type: 'dateRange' },
    },
  })

  const querySearch = buildQuery({
    filters: {
      search,
    },
    rules: {
      search: {
        type: 'multiFieldSearch',
        multiFields: [
          { field: `names`, langAware: true },
          { field: `categories.names`, langAware: true, isArray: true },
        ],
      },
    },
    language,
    removed: false,
  })

  const sorters = payload.sorters ?? {}
  const namesSort = sorters.names
  const quantitySort = sorters.quantity

  // UI shows names[language] || names.en — sort the same way, not the whole Map object
  const nameSortDir = namesSort == null ? null : (namesSort === 'desc' ? -1 : 1)
  const quantitySortDir = quantitySort == null ? null : (quantitySort === 'desc' ? -1 : 1)

  const mappedSorters = {
    ...(sorters.seq != null ? { seq: sorters.seq } : {}),
    ...(sorters.createdAt != null ? { createdAt: sorters.createdAt } : {}),
    ...(sorters.updatedAt != null ? { updatedAt: sorters.updatedAt } : {}),
    ...(sorters.price != null ? { minorPrice: sorters.price } : {}),
    ...(sorters.purchasePrice != null ? { minorPurchasePrice: sorters.purchasePrice } : {}),
    ...(sorters.currency != null ? { currencyId: sorters.currency } : {}),
    ...(sorters.purchaseCurrency != null ? { purchaseCurrencyId: sorters.purchaseCurrency } : {}),
    ...(sorters.productPropertiesGroup != null ? { productPropertiesGroupId: sorters.productPropertiesGroup } : {}),
  }

  const matchAndSort: PipelineStage[] = [
    { $match: query },
    { $match: querySearch },
  ]

  if (nameSortDir != null) {
    matchAndSort.push(
      {
        $addFields: {
          _sortName: {
            $toLower: {
              $ifNull: [`$names.${language}`, { $ifNull: ['$names.en', ''] }],
            },
          },
        },
      },
      { $sort: { _sortName: nameSortDir, _id: 1 } },
    )
  }
  else if (quantitySortDir != null) {
    matchAndSort.push(
      {
        $lookup: {
          from: 'stock-lots',
          localField: '_id',
          foreignField: 'productId',
          pipeline: [
            ...(selectedWarehouse !== undefined ? [{ $match: { warehouseId: selectedWarehouse } }] : []),
            { $group: { _id: null, count: { $sum: '$remainingCount' } } },
          ],
          as: '_qtySort',
        },
      },
      {
        $addFields: {
          _sortQuantity: { $ifNull: [{ $arrayElemAt: ['$_qtySort.count', 0] }, 0] },
        },
      },
      { $sort: { _sortQuantity: quantitySortDir, _id: 1 } },
    )
  }
  else {
    matchAndSort.push({
      $sort: buildSortQuery(mappedSorters, { seq: 1, _id: 1 }, { _id: 1 }),
    })
  }

  const itemsPipeline: PipelineStage[] = [
    {
      $lookup: {
        from: 'currencies',
        localField: 'currencyId',
        foreignField: '_id',
        as: 'currency',
      },
    },

    {
      $lookup: {
        from: 'currencies',
        localField: 'purchaseCurrencyId',
        foreignField: '_id',
        as: 'purchaseCurrency',
      },
    },

    {
      $lookup: {
        from: 'units',
        localField: 'unitId',
        foreignField: '_id',
        as: 'unit',
      },
    },

    {
      $lookup: {
        from: 'categories',
        localField: 'categoryIds',
        foreignField: '_id',
        as: 'categories',
      },
    },

    warehouseStockFromLotsLookup(),
    warehouseStockFromLotsAddFields(),

    {
      $lookup: {
        from: 'product-property-groups',
        localField: 'productPropertiesGroupId',
        foreignField: '_id',
        as: 'productPropertiesGroup',
      },
    },

    {
      $lookup: {
        from: 'barcodes',
        localField: 'barcodeIds',
        foreignField: '_id',
        as: 'barcodes',
      },
    },
    {
      $lookup: {
        from: 'product-properties',
        localField: 'productProperties._id',
        foreignField: '_id',
        as: 'productPropertiesData',
      },
    },
    {
      $addFields: {
        productPropertyOptionIds: {
          $reduce: {
            input: { $ifNull: ['$productProperties', []] },
            initialValue: [],
            in: {
              $setUnion: [
                '$$value',
                {
                  $filter: {
                    input: {
                      $cond: [
                        { $isArray: '$$this.value' },
                        '$$this.value',
                        [{ $ifNull: ['$$this.value', null] }],
                      ],
                    },
                    as: 'optionId',
                    cond: { $ne: ['$$optionId', null] },
                  },
                },
              ],
            },
          },
        },
      },
    },
    {
      $lookup: {
        from: 'product-property-options',
        localField: 'productPropertyOptionIds',
        foreignField: '_id',
        as: 'productPropertyOptions',
      },
    },
    {
      $addFields: {
        currency: { $arrayElemAt: ['$currency', 0] },
        purchaseCurrency: { $arrayElemAt: ['$purchaseCurrency', 0] },
        unit: { $arrayElemAt: ['$unit', 0] },
        productPropertiesGroup: {
          $arrayElemAt: ['$productPropertiesGroup', 0],
        },
      },
    },
    {
      $addFields: {
        productProperties: {
          $map: {
            input: { $ifNull: ['$productProperties', []] },
            as: 'prop',
            in: {
              $let: {
                vars: {
                  propData: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: '$productPropertiesData',
                          as: 'data',
                          cond: { $eq: ['$$data._id', '$$prop._id'] },
                        },
                      },
                      0,
                    ],
                  },
                  propValueIds: {
                    $filter: {
                      input: {
                        $cond: [
                          { $isArray: '$$prop.value' },
                          '$$prop.value',
                          [{ $ifNull: ['$$prop.value', null] }],
                        ],
                      },
                      as: 'valueId',
                      cond: { $ne: ['$$valueId', null] },
                    },
                  },
                },
                in: {
                  $mergeObjects: [
                    '$$prop',
                    {
                      id: '$$prop._id',

                      data: {
                        id: '$$propData._id',
                        names: '$$propData.names',
                        symbols: '$$propData.symbols',
                        type: '$$propData.type',
                        isRequired: '$$propData.isRequired',
                        showInTable: '$$propData.showInTable',
                      },

                      options: {
                        $map: {
                          input: {
                            $filter: {
                              input: '$productPropertyOptions',
                              as: 'option',
                              cond: {
                                $in: ['$$option._id', '$$propValueIds'],
                              },
                            },
                          },
                          as: 'option',
                          in: {
                            id: '$$option._id',
                            names: '$$option.names',
                            color: '$$option.color',
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },

        categories: {
          $map: {
            input: { $ifNull: ['$categories', []] },
            as: 'category',
            in: {
              id: '$$category._id',
              names: '$$category.names',
            },
          },
        },

        barcodes: {
          $map: {
            input: { $ifNull: ['$barcodes', []] },
            as: 'barcode',
            in: {
              id: '$$barcode._id',
              code: '$$barcode.code',
            },
          },
        },
      },
    },
    {
      $unset: [
        'productPropertiesData',
        'productPropertyOptions',
        'productPropertyOptionIds',
        'productProperties._id',
      ],
    },
    {
      $project: {
        _id: 0,
        id: '$_id',
        seq: 1,
        names: 1,
        minorPrice: 1,
        images: 1,
        createdAt: 1,
        updatedAt: 1,
        currency: {
          id: '$currency._id',
          names: '$currency.names',
          symbols: '$currency.symbols',
          scale: '$currency.scale',
        },
        minorPurchasePrice: {
          $cond: [
            payload.hasPurchasePricePermission,
            '$minorPurchasePrice',
            '$$REMOVE',
          ],
        },
        purchaseCurrency: {
          $cond: [
            payload.hasPurchasePricePermission,
            {
              id: '$purchaseCurrency._id',
              names: '$purchaseCurrency.names',
              symbols: '$purchaseCurrency.symbols',
              scale: '$purchaseCurrency.scale',
            },
            '$$REMOVE',
          ],
        },
        unit: {
          id: '$unit._id',
          names: '$unit.names',
          symbols: '$unit.symbols',
        },
        categories: 1,
        barcodes: 1,
        warehouseStock: {
          $map: {
            input: { $ifNull: ['$warehouseStock', []] },
            as: 'stock',
            in: {
              warehouseId: '$$stock.warehouseId',
              count: '$$stock.count',
              lastSaleAt: '$$stock.lastSaleAt',
              lastMoveAt: '$$stock.lastMoveAt',
            },
          },
        },
        productProperties: {
          id: 1,
          value: 1,
          data: {
            id: 1,
            names: 1,
            symbols: 1,
            type: 1,
            isRequired: 1,
            showInTable: 1,
          },
          options: {
            id: 1,
            names: 1,
            color: 1,
          },
        },
        productPropertiesGroup: {
          id: '$productPropertiesGroup._id',
          names: '$productPropertiesGroup.names',
        },
      },
    },
  ]

  // $facet packs the whole result into one BSON doc (16MB max). full lists stream instead.
  if (full) {
    const [items, countRaw] = await Promise.all([
      ProductModel.aggregate<ProductDBPopulated>([...matchAndSort, ...itemsPipeline]).exec(),
      ProductModel.aggregate<{ count: number }>([...matchAndSort, { $count: 'count' }]).exec(),
    ])
    return { items, total: countRaw[0]?.count ?? 0, page: current, pageSize }
  }

  const raw = await ProductModel.aggregate<AggregateResult<ProductDBPopulated>>([
    ...matchAndSort,
    {
      $facet: {
        items: [
          { $skip: (current - 1) * pageSize },
          { $limit: pageSize },
          ...itemsPipeline as PipelineStage.FacetPipelineStage[],
        ],
        count: [{ $count: 'count' }],
      },
    },
  ]).exec()
  const { items, total } = unwrapAggregate(raw)

  return { items, total, page: current, pageSize }
}

export async function findIndex(payload: GetProductsIndexRepoPayload) {
  const {
    search,
    ids,
    seq,
    names,
    language,
    price,
    purchasePrice,
    barcodes,
    categories,
    unit,
    productPropertiesGroup,
    productProperties,
  } = payload.filters

  const minorPriceFilter = await toMinorFilterValues(price, undefined)
  const minorPurchasePriceFilter = await toMinorFilterValues(purchasePrice, undefined)

  const query = buildQuery({
    filters: { _id: ids, seq, names, price: minorPriceFilter, purchasePrice: minorPurchasePriceFilter, barcodes, categories, unit, productPropertiesGroup, productProperties },
    rules: {
      _id: { type: 'array' },
      seq: { type: 'exact' },
      names: { type: 'string', langAware: true },
      active: { type: 'array' },
      price: { type: 'array', field: 'minorPrice' },
      purchasePrice: { type: 'array', field: 'minorPurchasePrice' },
      barcodes: { type: 'array' },
      categories: { type: 'array' },
      unit: { type: 'exact' },
      productPropertiesGroup: { type: 'exact' },
      productProperties: { type: 'array' },
    },
    language,
  })

  const queryLast = buildQuery({
    filters: { barcodes, categories, unit, productPropertiesGroup, productProperties, search },
    rules: {
      search: {
        type: 'multiFieldSearch',
        multiFields: [
          { field: `names`, langAware: true },
          { field: `categories.names`, langAware: true, isArray: true },
        ],
      },
    },
    language,
    removed: false,
  })

  const pipeline = [
    {
      $match: query,
    },
    {
      $match: queryLast,
    },
  ]

  const productsRaw = await ProductModel.aggregate(pipeline).exec()

  const productIndex = productsRaw.findIndex((doc: ProductDB) => String(doc._id) === String(payload.productId))

  return productIndex
}

export async function createOne(payload: CreateProductsRepoPayload, session?: ClientSession) {
  const [doc] = await ProductModel.create([payload], { session })
  return doc
}

export async function bulkWrite(payload: AnyBulkWriteOperation<any>[], session?: ClientSession) {
  return ProductModel.bulkWrite(payload, { session })
}

export async function updateById(id: string, payload: EditProductsRepoPayload) {
  return ProductModel.findOneAndUpdate(
    { _id: id },
    { $set: payload as unknown as Record<string, unknown> },
    { new: true, runValidators: true },
  ).exec()
}

export async function removeById(id: string) {
  return ProductModel.findOneAndUpdate(
    { _id: id },
    { $set: { removed: true } },
    { new: true, runValidators: true },
  ).exec()
}

export async function findByIds(payload: { ids: string[] }) {
  return ProductModel.find({ _id: { $in: payload.ids } }).lean<ProductDB[]>().exec()
}

export async function listIds(): Promise<string[]> {
  const docs = await ProductModel.find({ removed: { $ne: true } }).select({ _id: 1 }).lean().exec()
  return docs.map(doc => doc._id)
}

export async function listIdNames(payload: {
  current: number
  pageSize: number
  full?: boolean
  names?: string
}): Promise<{ items: Array<{ _id: string, names: unknown }>, total: number }> {
  const query: Record<string, unknown> = { removed: { $ne: true } }
  const names = payload.names?.trim()
  if (names !== undefined && names !== '') {
    const tokens = names.split(/\s+/).filter(Boolean)
    query.$and = tokens.map((token) => {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return {
        $or: [
          { 'names.ru': { $regex: escaped, $options: 'i' } },
          { 'names.en': { $regex: escaped, $options: 'i' } },
        ],
      }
    })
  }

  const total = await ProductModel.countDocuments(query)
  const find = ProductModel.find(query).select({ names: 1 }).sort({ seq: 1 })
  if (payload.full !== true)
    find.skip((payload.current - 1) * payload.pageSize).limit(payload.pageSize)

  const items = await find.lean().exec()
  return { items: items as Array<{ _id: string, names: unknown }>, total }
}

export async function findById(id: string, session?: ClientSession) {
  return ProductModel.findById(id, null, { session }).lean<ProductDB>().exec()
}

export async function addBarcodeToProducts(productIds: string[], barcodeId: string, session?: ClientSession) {
  return ProductModel.updateMany(
    { _id: { $in: productIds } },
    { $push: { barcodeIds: barcodeId } },
    { session },
  ).exec()
}

export async function removeBarcodeFromProducts(barcodeId: string) {
  return ProductModel.updateMany(
    { barcodeIds: barcodeId },
    { $pull: { barcodeIds: barcodeId } },
  ).exec()
}

export async function addQuantityToProducts({ productIds, quantityId, session }: { productIds: string[], quantityId: string, session?: ClientSession }) {
  return ProductModel.findOneAndUpdate(
    { _id: { $in: productIds } },
    { $push: { quantityIds: quantityId } },
    { new: true, runValidators: true, session },
  ).exec()
}

export function productPopulatedStages({
  productIdPath = '$productId',
  as = 'product',
  selectedWarehouse,
  hasPurchasePricePermission = true,
  unwrap,
  many = false,
}: {
  productIdPath?: string
  as?: string
  selectedWarehouse?: string
  hasPurchasePricePermission?: boolean
  unwrap?: boolean
  many?: boolean
} = {}): PipelineStage[] {
  const shouldUnwrap = unwrap ?? !many

  type LookupPipeline = NonNullable<PipelineStage.Lookup['$lookup']['pipeline']>

  const productPipeline: LookupPipeline = [
    {
      $match: {
        $expr: many
          ? {
              $in: [
                '$_id',
                {
                  $ifNull: ['$$productIds', []],
                },
              ],
            }
          : {
              $eq: ['$_id', '$$productId'],
            },
      },
    },

    {
      $unwind: {
        path: '$productProperties',
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $lookup: {
        from: 'product-properties',
        localField: 'productProperties._id',
        foreignField: '_id',
        as: 'productProperties.data',
      },
    },

    {
      $lookup: {
        from: 'product-property-options',
        let: {
          value: '$productProperties.value',
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $in: [
                  '$_id',
                  {
                    $cond: [
                      { $isArray: '$$value' },
                      '$$value',
                      {
                        $cond: [
                          { $ne: ['$$value', null] },
                          ['$$value'],
                          [],
                        ],
                      },
                    ],
                  },
                ],
              },
            },
          },
        ],
        as: 'productProperties.options',
      },
    },

    {
      $group: {
        _id: '$_id',
        doc: {
          $first: '$$ROOT',
        },
        productProperties: {
          $push: '$productProperties',
        },
      },
    },

    {
      $addFields: {
        'doc.productProperties': '$productProperties',
      },
    },

    {
      $replaceRoot: {
        newRoot: '$doc',
      },
    },

    {
      $lookup: {
        from: 'currencies',
        localField: 'currencyId',
        foreignField: '_id',
        as: 'currency',
      },
    },

    {
      $lookup: {
        from: 'currencies',
        localField: 'purchaseCurrencyId',
        foreignField: '_id',
        as: 'purchaseCurrency',
      },
    },

    {
      $lookup: {
        from: 'units',
        localField: 'unitId',
        foreignField: '_id',
        as: 'unit',
      },
    },

    {
      $lookup: {
        from: 'categories',
        localField: 'categoryIds',
        foreignField: '_id',
        as: 'categories',
      },
    },

    warehouseStockFromLotsLookup(),
    warehouseStockFromLotsAddFields(),

    {
      $lookup: {
        from: 'product-property-groups',
        localField: 'productPropertiesGroupId',
        foreignField: '_id',
        as: 'productPropertiesGroup',
      },
    },

    {
      $lookup: {
        from: 'barcodes',
        localField: 'barcodeIds',
        foreignField: '_id',
        as: 'barcodes',
      },
    },

    {
      $addFields: {
        currency: {
          $arrayElemAt: ['$currency', 0],
        },
        purchaseCurrency: {
          $arrayElemAt: ['$purchaseCurrency', 0],
        },
        unit: {
          $arrayElemAt: ['$unit', 0],
        },
        productPropertiesGroup: {
          $arrayElemAt: ['$productPropertiesGroup', 0],
        },
        productProperties: {
          $filter: {
            input: {
              $map: {
                input: '$productProperties',
                as: 'prop',
                in: {
                  id: '$$prop._id',
                  value: '$$prop.value',
                  data: {
                    $let: {
                      vars: {
                        data: {
                          $arrayElemAt: ['$$prop.data', 0],
                        },
                      },
                      in: {
                        id: '$$data._id',
                        names: '$$data.names',
                        symbols: '$$data.symbols',
                        type: '$$data.type',
                        isRequired: '$$data.isRequired',
                        showInTable: '$$data.showInTable',
                      },
                    },
                  },
                  options: {
                    $map: {
                      input: '$$prop.options',
                      as: 'option',
                      in: {
                        id: '$$option._id',
                        names: '$$option.names',
                        color: '$$option.color',
                      },
                    },
                  },
                },
              },
            },
            as: 'prop',
            cond: {
              $ne: ['$$prop.id', null],
            },
          },
        },
        categories: {
          $map: {
            input: '$categories',
            as: 'category',
            in: {
              id: '$$category._id',
              names: '$$category.names',
            },
          },
        },
        barcodes: {
          $map: {
            input: '$barcodes',
            as: 'barcode',
            in: {
              id: '$$barcode._id',
              code: '$$barcode.code',
            },
          },
        },
      },
    },
  ]

  if (selectedWarehouse !== undefined) {
    productPipeline.push({
      $addFields: {
        quantitySort: {
          $let: {
            vars: {
              hit: {
                $first: {
                  $filter: {
                    input: '$warehouseStock',
                    as: 'q',
                    cond: {
                      $eq: ['$$q.warehouseId', selectedWarehouse],
                    },
                  },
                },
              },
            },
            in: {
              $ifNull: ['$$hit.count', 0],
            },
          },
        },
      },
    })
  }

  productPipeline.push({
    $project: {
      _id: 0,
      id: '$_id',
      seq: 1,
      names: 1,
      minorPrice: 1,
      currency: {
        id: '$currency._id',
        names: '$currency.names',
        symbols: '$currency.symbols',
        scale: '$currency.scale',
      },
      ...(hasPurchasePricePermission
        ? {
            minorPurchasePrice: 1,
            purchaseCurrency: {
              id: '$purchaseCurrency._id',
              names: '$purchaseCurrency.names',
              symbols: '$purchaseCurrency.symbols',
              scale: '$purchaseCurrency.scale',
            },
          }
        : {}),
      barcodes: 1,
      categories: 1,
      unit: {
        id: '$unit._id',
        names: '$unit.names',
        symbols: '$unit.symbols',
      },
      ...(selectedWarehouse !== undefined
        ? {
            quantitySort: 1,
          }
        : {}),
      warehouseStock: {
        count: 1,
        warehouseId: 1,
        lastSaleAt: 1,
        lastMoveAt: 1,
      },
      images: 1,
      productProperties: {
        id: 1,
        value: 1,
        data: {
          id: 1,
          names: 1,
          symbols: 1,
          type: 1,
          isRequired: 1,
          showInTable: 1,
        },
        options: {
          id: 1,
          names: 1,
          color: 1,
        },
      },
      productPropertiesGroup: {
        id: '$productPropertiesGroup._id',
        names: '$productPropertiesGroup.names',
      },
      createdAt: 1,
      updatedAt: 1,
    },
  })

  const stages: PipelineStage[] = [
    {
      $lookup: {
        from: 'products',
        let: many
          ? {
              productIds: productIdPath,
            }
          : {
              productId: productIdPath,
            },
        pipeline: productPipeline,
        as,
      },
    },
  ]

  if (shouldUnwrap) {
    stages.push({
      $addFields: {
        [as]: {
          $first: `$${as}`,
        },
      },
    })
  }

  return stages
}
