import { BarChart, Bar, LabelList, XAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { categoryColors } from './categories'
import { spendingByCategory } from './spending'

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function ChartTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { category, total, fill } = payload[0].payload;
  return (
    <div className="chart-tip" style={{ "--cat": fill }}>
      <span className="chart-tip-name">{capitalize(category)}</span>
      <span className="chart-tip-total">${total.toLocaleString()}</span>
    </div>
  );
}

function SpendingChart({ transactions, selected, onSelect }) {
  const data = spendingByCategory(transactions).map(d => ({
    ...d,
    fill: categoryColors[d.category],
    fillOpacity: selected !== "all" && selected !== d.category ? 0.3 : 1,
  }));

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
          <p className="chart-hint">Select a bar to show only that category below.</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} barCategoryGap="8%" margin={{ top: 24, right: 8, bottom: 0, left: 8 }}>
              <XAxis
                dataKey="category"
                tickLine={false}
                axisLine={{ stroke: '#243a4d' }}
                tickFormatter={capitalize}
              />
              <Tooltip
                content={<ChartTip />}
                cursor={false}
                animationDuration={150}
              />
              <Bar
                dataKey="total"
                radius={[6, 6, 0, 0]}
                maxBarSize={140}
                onClick={(bar) => onSelect(bar.category === selected ? "all" : bar.category)}
              >
                <LabelList
                  dataKey="total"
                  position="top"
                  fill="#e8f0f4"
                  fontSize={13}
                  formatter={v => `$${v.toLocaleString()}`}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
}

export default SpendingChart
