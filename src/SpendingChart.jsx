import { useMemo } from 'react'
import { BarChart, Bar, LabelList, XAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { categoryColors } from './categories'
import { spendingByCategory } from './spending'
import { money } from './format'

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function ChartTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { category, total, fill } = payload[0].payload;
  return (
    <div className="chart-tip" style={{ "--cat": fill }}>
      <span className="chart-tip-name">{capitalize(category)}</span>
      <span className="chart-tip-total">{money(total)}</span>
    </div>
  );
}

function SpendingChart({ transactions, selected, onSelect }) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const data = useMemo(
    () =>
      spendingByCategory(transactions).map(d => ({
        ...d,
        fill: categoryColors[d.category],
        fillOpacity: selected !== "all" && selected !== d.category ? 0.3 : 1,
      })),
    [transactions, selected]
  );

  return (
    <div className="spending-chart">
      <div className="chart-head">
        <h2>Where it went</h2>
        {selected !== "all" && (
          <button type="button" className="link-btn" onClick={() => onSelect("all")}>
            Show all categories
          </button>
        )}
      </div>

      {data.length === 0 ? (
        <p>No expenses yet. Add one to see spending by category.</p>
      ) : (
        <>
          <p className="chart-hint">Select a bar, or use the category filter below, to show only that category.</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} barCategoryGap="8%" margin={{ top: 24, right: 8, bottom: 0, left: 8 }}>
              <XAxis dataKey="category" tickLine={false} tickFormatter={capitalize} />
              <Tooltip
                content={<ChartTip />}
                cursor={false}
                animationDuration={reduceMotion ? 0 : 150}
              />
              <Bar
                dataKey="total"
                radius={[6, 6, 0, 0]}
                maxBarSize={140}
                isAnimationActive={!reduceMotion}
                onClick={(bar) => onSelect(bar.category === selected ? "all" : bar.category)}
              >
                <LabelList dataKey="total" position="top" fontSize={13} formatter={money} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
}

export default SpendingChart
