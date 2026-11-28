import { join } from 'path'
import { app } from 'electron'
import { Sequelize } from 'sequelize'
import { initMonthEntry } from './models/MonthEntry'

let sequelize: Sequelize | null = null

export function databasePath(): string {
  return join(app.getPath('userData'), 'banco-de-horas.sqlite')
}

export async function initDb(): Promise<Sequelize> {
  if (sequelize) return sequelize

  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: databasePath(),
    logging: false
  })

  initMonthEntry(sequelize)
  await sequelize.sync()
  return sequelize
}

export async function closeDb(): Promise<void> {
  if (!sequelize) return
  await sequelize.close()
  sequelize = null
}
