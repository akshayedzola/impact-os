import { Dashboard } from '@/types/project'
import { Badge } from '@/components/ui/badge'
import { BarChart3, PieChart, TrendingUp, Filter } from 'lucide-react'

const CHART_ICONS: Record<string, typeof BarChart3> = {
  horizontal_bar: BarChart3,
  vertical_bar: BarChart3,
  line: TrendingUp,
  donut: PieChart,
  gauge: PieChart,
  stacked_bar: BarChart3,
  funnel: BarChart3,
}

export function DashboardWireframe({ dashboard }: { dashboard: Dashboard }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-gray-900">{dashboard.name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{dashboard.purpose}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Badge variant="info">{dashboard.audience}</Badge>
            <Badge variant="secondary" className="capitalize">{dashboard.refresh_frequency}</Badge>
          </div>
        </div>

        {dashboard.key_questions?.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-gray-400 mb-1.5">Key questions answered:</p>
            <div className="flex flex-wrap gap-1.5">
              {dashboard.key_questions.map((q, i) => (
                <span key={i} className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-lg">{q}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Wireframe layout */}
      <div className="p-5 space-y-4">
        {/* Row 1: KPI Cards */}
        {dashboard.layout?.row_1_kpi_cards?.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-400 mb-2">KPI Cards</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {dashboard.layout.row_1_kpi_cards.map((kpi, i) => (
                <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">{kpi.label}</p>
                  <p className="text-lg font-bold text-gray-400">—</p>
                  <p className="text-xs text-gray-400 mt-1 font-mono truncate">{kpi.formula}</p>
                  {kpi.comparison !== 'none' && (
                    <Badge variant="info" className="text-xs mt-1 capitalize">{kpi.comparison?.replace('_', ' ')}</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Row 2: Charts */}
        {dashboard.layout?.row_2_charts?.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-400 mb-2">Charts</p>
            <div className="grid grid-cols-2 gap-3">
              {dashboard.layout.row_2_charts.map((chart, i) => {
                const Icon = CHART_ICONS[chart.chart_type] ?? BarChart3
                return (
                  <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-4 min-h-[100px] flex flex-col items-center justify-center">
                    <Icon className="w-6 h-6 text-gray-300 mb-2" />
                    <p className="text-xs text-gray-500 text-center font-medium">{chart.title}</p>
                    <p className="text-xs text-gray-400 text-center capitalize">{chart.chart_type?.replace('_', ' ')}</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Row 3: More Charts */}
        {dashboard.layout?.row_3_charts?.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {dashboard.layout.row_3_charts.map((chart, i) => {
              const Icon = CHART_ICONS[chart.chart_type] ?? BarChart3
              return (
                <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-4 min-h-[80px] flex flex-col items-center justify-center">
                  <Icon className="w-5 h-5 text-gray-300 mb-1" />
                  <p className="text-xs text-gray-500 text-center">{chart.title}</p>
                </div>
              )
            })}
          </div>
        )}

        {/* Row 4: Detail table */}
        {dashboard.layout?.row_4_table && (
          <div>
            <p className="text-xs font-medium text-gray-400 mb-2">Detail Table</p>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                <p className="text-xs font-medium text-gray-600">{dashboard.layout.row_4_table.title}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr>
                      {dashboard.layout.row_4_table.columns?.map((col) => (
                        <th key={col} className="text-left px-4 py-2 text-gray-500 bg-gray-50 font-medium whitespace-nowrap">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3].map((row) => (
                      <tr key={row} className="border-t border-gray-50">
                        {dashboard.layout.row_4_table.columns?.map((col) => (
                          <td key={col} className="px-4 py-2 text-gray-300">—</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Filters & RAG */}
        <div className="flex items-start gap-4">
          {dashboard.filters?.length > 0 && (
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-400 mb-1.5 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Filters
              </p>
              <div className="flex flex-wrap gap-1.5">
                {dashboard.filters.map((f) => (
                  <span key={f} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{f}</span>
                ))}
              </div>
            </div>
          )}

          {dashboard.rag_indicators?.length > 0 && (
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-400 mb-1.5">RAG Indicators</p>
              <div className="space-y-1">
                {dashboard.rag_indicators.map((rag, i) => (
                  <div key={i} className="text-xs flex items-center gap-2">
                    <span className="font-medium text-gray-600 truncate">{rag.metric}</span>
                    <span className="w-2 h-2 rounded-full bg-green-400 shrink-0" title={rag.green} />
                    <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" title={rag.amber} />
                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" title={rag.red} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
