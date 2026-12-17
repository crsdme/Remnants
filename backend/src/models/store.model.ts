import type { HydratedDocument } from 'mongoose'
import type { SUPPORTED_LANGUAGES_TYPE } from '@/config/constants'
import type { StoreDB } from '@/types'
import mongoose, { Schema } from 'mongoose'
import { v4 as uuidv4 } from 'uuid'
import { SUPPORTED_LANGUAGES } from '@/config/constants'
import { uuidValidator } from '@/utils/'

export type StoreDoc = HydratedDocument<StoreDB>

const StoreSchema: Schema = new Schema(
  {
    _id: {
      type: String,
      default: uuidv4,
      validate: uuidValidator,
    },
    names: {
      type: Map,
      of: String,
      required: true,
      validate: {
        validator(value: Map<string, string>) {
          return Array.from(value.keys()).every(key =>
            SUPPORTED_LANGUAGES.includes(key as SUPPORTED_LANGUAGES_TYPE),
          )
        },
        message: 'Supported languages only',
      },
    },
    priority: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
    warehouseIds: [{
      type: String,
      ref: 'Warehouse',
      default: [],
    }],
    cashregisterIds: [{
      type: String,
      ref: 'cashregister',
      default: [],
    }],
    siteIds: [{
      type: String,
      ref: 'site',
      default: [],
    }],
    expenseCategoryIds: [{
      type: String,
      ref: 'expense-category',
      default: [],
    }],
    deliveryServiceIds: [{
      type: String,
      ref: 'delivery-service',
      default: [],
    }],
    orderSourceIds: [{
      type: String,
      ref: 'order-source',
      default: [],
    }],
    orderStatusIds: [{
      type: String,
      ref: 'order-status',
      default: [],
    }],
    removed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
)

StoreSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id
    delete ret._id
    delete ret.removed
  },
})

StoreSchema.index({ removed: 1, active: 1 })
StoreSchema.index({ priority: 1 })
StoreSchema.index({ warehouseIds: 1 })
StoreSchema.index({ cashregisterIds: 1 })

export const StoreModel = mongoose.model<StoreDoc>('store', StoreSchema)
