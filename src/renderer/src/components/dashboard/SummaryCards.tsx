import { CalendarDays, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { formatMinutes } from '@shared/time'
import { StatCard } from '@renderer/components/ui/StatCard'

interface SummaryCardsProps {
  credits: number
  debits: number
  balance: number
  count: number
  year: number | 'all'
}

export function SummaryCards({
  credits,
  debits,
  balance,
  count,
  year
}: SummaryCardsProps): React.JSX.Element {
  const periodLabel = year === 'all' ? 'todos os anos' : String(year)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title={year === 'all' ? 'Saldo acumulado' : `Saldo de ${year}`}
        value={formatMinutes(balance, true)}
        hint={`em ${periodLabel}`}
        icon={<Wallet className="h-5 w-5" />}
        tone={balance >= 0 ? 'neutral' : 'wine'}
        valueClassName={balance >= 0 ? 'text-white' : 'text-wine-300'}
      />
      <StatCard
        title="Horas positivas"
        value={formatMinutes(credits)}
        hint={`em ${periodLabel}`}
        icon={<TrendingUp className="h-5 w-5" />}
        tone="neutral"
      />
      <StatCard
        title="Horas devidas"
        value={formatMinutes(debits)}
        hint={`em ${periodLabel}`}
        icon={<TrendingDown className="h-5 w-5" />}
        tone="wine"
      />
      <StatCard
        title="Lançamentos"
        value={String(count)}
        hint={count === 1 ? 'mês registrado' : 'meses registrados'}
        icon={<CalendarDays className="h-5 w-5" />}
        tone="neutral"
      />
    </div>
  )
}
