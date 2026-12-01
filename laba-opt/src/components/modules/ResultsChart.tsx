import KineticText from "../animations/KineticText";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export interface SimulationResult {
  base_data: {
    biaya_awal: number;
    biaya_baru: number;
    biaya_eceran: number;
  };
  progres3: {
    solusi_awal: number[];
    solusi_skenario: number[];
    biaya_awal: number;
    biaya_skenario: number;
    biaya_eceran: number;
  };
  data_processing: {
    jumlah_produk: number;
    kuantitas_pesanan: number[];
    biaya_model: number;
    biaya_eceran: number;
    solusi: number[];
  };
  monte_carlo_summary: {
    mean_profit: number;
    max_profit: number;
    min_profit: number;
    median_profit: number;
    optimal_price: number;
    optimal_cost: number;
    profit_probability: number;
  };
  profit_distribution: {
    counts: number[];
    edges: number[];
  };
  workflow: { module: string; status: string }[];
  generated_charts: number;
  simulation_count: number;
  price_multiplier: number;
  std_dev: number;
  seed: number | null;
}

const formatCurrency = (value: number) =>
  `Rp ${Math.round(value).toLocaleString('id-ID')}`;

export default function ResultsChart({ data }: { data: SimulationResult }) {
  const summary = data.monte_carlo_summary;
  const maxCount = Math.max(...data.profit_distribution.counts, 1);
  const binLabels = data.profit_distribution.edges;

  return (
    <div className="result-content">
      <div className="profit-highlight">
        <div className="profit-copy">
          <span>ESTIMASI LABA RATA-RATA</span>
          <KineticText text={formatCurrency(summary.mean_profit)} />
        </div>
        <div className="probability-chip"><CheckCircle2 size={14} />{summary.profit_probability.toFixed(1)}% peluang profit</div>
      </div>

      <div className="chart-header">
        <div><strong>Distribusi hasil</strong><span>{data.simulation_count.toLocaleString('id-ID')} iterasi Monte Carlo</span></div>
        <span className="chart-legend"><i />Laba bersih</span>
      </div>
      <div className="chart-area" role="group" aria-label="Histogram distribusi simulasi laba">
        <div className="chart-guides"><span /><span /><span /></div>
        <div className="histogram">
          {data.profit_distribution.counts.map((count, index) => {
            const height = Math.max((count / maxCount) * 100, 2);
            const rangeStart = binLabels[index];
            const rangeEnd = binLabels[index + 1];
            return (
              <div className="histogram-column" key={`${index}-${count}`}>
                <button
                  type="button"
                  className={`histogram-bar ${index === Math.floor(data.profit_distribution.counts.length * 0.72) ? 'highlight' : ''}`}
                  style={{ height: `${height}%` }}
                  aria-label={`Laba ${formatCurrency(rangeStart)} hingga ${formatCurrency(rangeEnd)}, ${count.toLocaleString('id-ID')} iterasi`}
                >
                  <span className="histogram-tooltip" aria-hidden="true">
                    <strong>{formatCurrency(rangeStart)} hingga {formatCurrency(rangeEnd)}</strong>
                    <span>{count.toLocaleString('id-ID')} iterasi</span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
        <div className="chart-axis"><span>{formatCurrency(binLabels[0])}</span><span>Rentang profit bersih</span><span>{formatCurrency(binLabels[binLabels.length - 1])}</span></div>
      </div>

      <div className="result-stats">
        <div><span><i className="stat-dot green" />Laba maksimum</span><strong>{formatCurrency(summary.max_profit)}<ArrowUpRight size={13} /></strong></div>
        <div><span><i className="stat-dot muted" />Harga optimal</span><strong>{formatCurrency(summary.optimal_price)}</strong></div>
        <div><span><i className="stat-dot blue" />Biaya estimasi</span><strong>{formatCurrency(summary.optimal_cost)}</strong></div>
      </div>
    </div>
  );
}
