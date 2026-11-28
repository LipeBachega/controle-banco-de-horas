import { DataTypes, Model, type Optional, type Sequelize } from 'sequelize'

export interface MonthEntryAttributes {
  id: string
  year: number
  month: number
  creditsMinutes: number
  debitsMinutes: number
  updatedAt?: Date
}

export type MonthEntryCreation = Optional<
  MonthEntryAttributes,
  'id' | 'updatedAt'
>

export class MonthEntry extends Model<MonthEntryAttributes, MonthEntryCreation> {
  declare id: string
  declare year: number
  declare month: number
  declare creditsMinutes: number
  declare debitsMinutes: number
  declare updatedAt: Date
}

export function initMonthEntry(sequelize: Sequelize): void {
  MonthEntry.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4
      },
      year: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      month: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      creditsMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'credits_minutes'
      },
      debitsMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'debits_minutes'
      }
    },
    {
      sequelize,
      tableName: 'month_entries',
      timestamps: true,
      createdAt: false,
      updatedAt: 'updatedAt',
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['year', 'month']
        }
      ]
    }
  )
}
