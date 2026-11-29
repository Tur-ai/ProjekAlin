'use client';

import { useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';

export interface SimParams {
  sim_count: number;
  multiplier: number;
  std_dev: number;
  seed?: number;
}

interface Props {
  onSimulate: (params: SimParams) => void;
  loading: boolean;
}

export default function SimForm({ onSimulate, loading }: Props) {
  const [simCount, setSimCount] = useState(1000);
  const [multiplier, setMultiplier] = useState(1.1);
  const [stdDev, setStdDev] = useState(0.05);
  const [seed, setSeed] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSimulate({
      sim_count: simCount,
      multiplier,
      std_dev: stdDev,
      ...(seed === '' ? {} : { seed: Number(seed) }),
    });
  };

  return (
    <form className="simulation-form" onSubmit={handleSubmit}>
      <label className="form-label" htmlFor="sim-count">Jumlah simulasi <span>ITERASI</span></label>
      <div className="number-input-wrap">
        <input
          id="sim-count"
          type="number"
          min={100}
          max={10000}
          step={100}
          value={simCount}
          onChange={(event) => setSimCount(Number(event.target.value))}
          required
        />
        <span className="input-suffix">run</span>
      </div>
      <div className="field-hint">Antara 100 sampai 10.000 iterasi</div>

      <div className="range-label-row">
        <label className="form-label" htmlFor="price-multiplier">Faktor harga jual</label>
        <span className="range-value">{multiplier.toFixed(2)}<small>×</small></span>
      </div>
      <input
        id="price-multiplier"
        className="price-slider"
        type="range"
        min={0.8}
        max={1.5}
        step={0.01}
        value={multiplier}
        style={{ '--range-progress': `${((multiplier - 0.8) / 0.7) * 100}%` } as React.CSSProperties}
        onChange={(event) => setMultiplier(Number(event.target.value))}
      />
      <div className="range-bounds"><span>0,80×</span><span>Harga katalog</span><span>1,50×</span></div>

      <div className="range-label-row">
        <label className="form-label" htmlFor="price-volatility">Volatilitas harga</label>
        <span className="range-value">{(stdDev * 100).toFixed(0)}<small>%</small></span>
      </div>
      <input
        id="price-volatility"
        className="price-slider"
        type="range"
        min={0}
        max={0.1}
        step={0.01}
        value={stdDev}
        style={{ '--range-progress': `${(stdDev / 0.1) * 100}%` } as React.CSSProperties}
        onChange={(event) => setStdDev(Number(event.target.value))}
      />
      <div className="range-bounds"><span>0%</span><span>Deviasi standar</span><span>10%</span></div>

      <label className="form-label seed-label" htmlFor="simulation-seed">Seed deterministik <span>OPSIONAL</span></label>
      <div className="number-input-wrap seed-input-wrap">
        <input
          id="simulation-seed"
          type="number"
          min={0}
          max={4294967295}
          step={1}
          value={seed}
          placeholder="Acak setiap simulasi"
          onChange={(event) => setSeed(event.target.value)}
        />
        <span className="input-suffix">seed</span>
      </div>

      <div className="parameter-summary">
        <span><i className="summary-indicator" />Distribusi harga normal</span>
        <strong>σ {(stdDev * 100).toFixed(0)}%</strong>
      </div>
      <button className="run-button micro-shadow" type="submit" disabled={loading || simCount < 100 || simCount > 10000}>
        <span className="run-icon"><Play size={14} fill="currentColor" /></span>
        {loading ? 'Mesin sedang menghitung…' : 'Jalankan simulasi'}
        {!loading && <ArrowRight size={17} className="run-arrow" />}
      </button>
    </form>
  );
}
