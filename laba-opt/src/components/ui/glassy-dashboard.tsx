'use client';

import '@fontsource-variable/manrope';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Command,
  Cpu,
  Download,
  HelpCircle,
  Layers3,
  LayoutDashboard,
  Search,
  Settings2,
  Sparkles,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import LiquidCursor from '@/components/animations/LiquidCursor';
import ResultsChart, { type SimulationResult } from '@/components/modules/ResultsChart';
import SimForm, { type SimParams } from '@/components/modules/SimForm';
import { InteractivePhotoStack } from '@/components/ui/photo-stack';

gsap.registerPlugin(useGSAP);

type DashboardView = 'command' | 'trends' | 'metrics' | 'operations';

interface GlassyDashboardProps {
  workspaceName?: string;
  panelFrost?: number;
}

const views: { id: DashboardView; label: string; short: string; description: string; icon: LucideIcon }[] = [
  { id: 'command', label: 'Command center', short: 'Home', description: 'Simulasi laba dan ringkasan keputusan.', icon: LayoutDashboard },
  { id: 'trends', label: 'Tren skenario', short: 'Tren', description: 'Bandingkan distribusi dan skenario biaya.', icon: TrendingUp },
  { id: 'metrics', label: 'Model SPL', short: 'Model', description: 'Telusuri variabel dan hasil olah data.', icon: BarChart3 },
  { id: 'operations', label: 'Workflow', short: 'Alur', description: 'Pantau modul backend dan tahap pemrosesan.', icon: ClipboardList },
];

const creators = [
  {
    name: 'Azhar Faturrahman',
    photo: '/assets/Fatur.jpeg',
    imagePosition: 'center 54%',
    role: 'Web Developer & Infrastructure Lead',
    quote: 'Baris kode yang rapi dan server yang tangguh adalah jembatan utama agar setiap inovasi dapat diakses tanpa batas.',
    description: 'Memastikan arsitektur aplikasi berjalan cepat, aman, serta mengelola deployment dan hosting agar platform selalu siap melayani pengunjung kapan saja.',
  },
  {
    name: 'Fauzi Awaludin Kamal',
    photo: '/assets/Fauzi.jpeg',
    imagePosition: 'center 54%',
    role: 'Model Architect & Co-Developer',
    quote: 'Di balik setiap keputusan cerdas, ada perhitungan matematis dan simulasi yang bekerja dalam diam.',
    description: 'Merancang logika inti, permodelan perhitungan serta simulasi sistem, sekaligus berkolaborasi penuh bersama Azhar Faturrahman dalam menyatukan mesin komputasi ke dalam aplikasi web.',
  },
  {
    name: 'Wildan Nurohim',
    photo: '/assets/Wildan.jpeg',
    imagePosition: 'center 63%',
    role: 'UI/UX & Visual Designer',
    quote: 'Desain bukan sekadar tentang apa yang terlihat indah, melainkan bagaimana pengguna merasa nyaman dan mudah memahaminya.',
    description: 'Menerjemahkan data serta fitur yang kompleks menjadi antarmuka visual yang intuitif, modern, dan memanjakan mata pengunjung.',
  },
];

const reference = {
  packagePrice: 465_000,
  modelCost: 409_150,
  scenarioCost: 502_150,
  retailCost: 471_700,
  solution: [38_700, 620, 30_225],
  scenarioSolution: [38_700, 620, 76_725],
  rows: [
    { name: 'Poster', values: [1, 0, 0, 38_700] },
    { name: 'Brosur', values: [0, 500, 0, 310_000] },
    { name: 'Paket A', values: [1, 500, 1, 378_925] },
  ],
};

const formatRp = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

const compactRp = (value: number) =>
  `Rp ${new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)}`;

function GlassPanel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`gd-panel ${className}`} data-gd-enter>{children}</section>;
}

function MetricTile({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'teal' | 'coral';
}) {
  return (
    <article className={`gd-metric gd-metric-${tone}`} data-gd-enter>
      <div className="gd-metric-label"><span>{label}</span><Icon size={16} aria-hidden="true" /></div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function ScenarioChart({ data }: { data: SimulationResult | null }) {
  const scenarios = [
    { label: 'Model awal', value: data?.progres3.biaya_awal ?? reference.modelCost, tone: 'teal' },
    { label: 'Paket A +10%', value: data?.progres3.biaya_skenario ?? reference.scenarioCost, tone: 'coral' },
    { label: 'Harga eceran', value: data?.progres3.biaya_eceran ?? reference.retailCost, tone: 'ochre' },
  ];
  const maxValue = Math.max(...scenarios.map((scenario) => scenario.value));

  return (
    <div className="gd-scenario-chart" role="img" aria-label="Perbandingan biaya model awal, skenario paket sepuluh persen, dan harga eceran">
      <div className="gd-scenario-guides"><span /><span /><span /></div>
      <div className="gd-scenario-bars">
        {scenarios.map((scenario) => (
          <div className="gd-scenario-column" key={scenario.label}>
            <strong>{compactRp(scenario.value)}</strong>
            <span className={`gd-scenario-bar tone-${scenario.tone}`} style={{ height: `${Math.max(8, scenario.value / maxValue * 100)}%` }} />
            <small>{scenario.label}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function ModelTable({ data }: { data: SimulationResult | null }) {
  const solution = data?.data_processing.solusi ?? reference.solution;

  return (
    <div className="gd-table-wrap">
      <table className="gd-model-table">
        <thead><tr><th>Komponen</th><th>Poster</th><th>Brosur</th><th>X-Banner</th><th>Ruas kanan</th></tr></thead>
        <tbody>
          {reference.rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              {row.values.map((value, index) => <td key={`${row.name}-${index}`}>{value.toLocaleString('id-ID')}</td>)}
            </tr>
          ))}
          <tr className="gd-solution-row">
            <th scope="row">Solusi awal</th>
            {solution.map((value, index) => <td key={`solution-${index}`}>{formatRp(value)}</td>)}
            <td><CheckCircle2 size={14} /> Tervalidasi</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function GlassyDashboard({
  workspaceName = 'PrimaGraphia',
  panelFrost = 16,
}: GlassyDashboardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeView, setActiveView] = useState<DashboardView>('command');
  const [results, setResults] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [error, setError] = useState('');
  const [visualizationError, setVisualizationError] = useState('');
  const [downloadingVisualizations, setDownloadingVisualizations] = useState(false);
  const [visualizationsDownloaded, setVisualizationsDownloaded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedCreator, setSelectedCreator] = useState<(typeof creators)[number] | null>(null);
  const [search, setSearch] = useState('');
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeRead, setNoticeRead] = useState(false);
  const currentView = views.find((view) => view.id === activeView) ?? views[0];
  const activeViewIndex = views.findIndex((view) => view.id === activeView);

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const checkService = async () => {
      try {
        const response = await fetch('/api/health', { cache: 'no-store' });
        if (!response.ok) throw new Error('Backend tidak merespons.');
        if (active) setServiceStatus('online');
      } catch {
        if (active) setServiceStatus('offline');
      }
    };
    void checkService();
    const interval = window.setInterval(checkService, 20_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setNoticeOpen(false);
        setSelectedCreator(null);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      '[data-gd-enter]',
      { y: 12, opacity: 0, filter: 'blur(3px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.46, stagger: 0.045, ease: 'power2.out', clearProps: 'all' },
    );
  }, { scope: rootRef, dependencies: [activeView], revertOnUpdate: true });

  const changeView = (view: DashboardView) => {
    setActiveView(view);
    window.history.replaceState(window.history.state, '', `#${view}`);
    setSearchOpen(false);
    setSearch('');
    setNoticeOpen(false);
  };

  const runSimulation = async (params: SimParams) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/simulasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Simulasi tidak berhasil dijalankan.');
      setResults(body as SimulationResult);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Tidak dapat terhubung ke backend.');
    } finally {
      setLoading(false);
    }
  };

  const exportResult = () => {
    if (!results) return;
    const summary = results.monte_carlo_summary;
    const rows = [
      ['Metrik', 'Nilai'],
      ['Jumlah simulasi', results.simulation_count],
      ['Faktor harga', results.price_multiplier],
      ['Deviasi standar', results.std_dev],
      ['Seed', results.seed ?? 'acak'],
      ['Rata-rata laba', Math.round(summary.mean_profit)],
      ['Median laba', Math.round(summary.median_profit)],
      ['Laba maksimum', Math.round(summary.max_profit)],
      ['Probabilitas laba positif (%)', summary.profit_probability.toFixed(2)],
      ['Biaya model awal', Math.round(results.progres3.biaya_awal)],
      ['Biaya skenario +10%', Math.round(results.progres3.biaya_skenario)],
      ['Biaya eceran', Math.round(results.progres3.biaya_eceran)],
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'primagraphia-simulasi-laba.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const downloadVisualizations = async () => {
    setDownloadingVisualizations(true);
    setVisualizationError('');
    try {
      const response = await fetch('/api/visualisasi', { method: 'POST' });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error || 'Grafik Python gagal dibuat.');
      }
      const archive = await response.blob();
      const url = URL.createObjectURL(archive);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'primagraphia-visualisasi.zip';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setVisualizationsDownloaded(true);
    } catch (requestError) {
      setVisualizationError(requestError instanceof Error ? requestError.message : 'Grafik Python gagal dibuat.');
    } finally {
      setDownloadingVisualizations(false);
    }
  };

  const filteredViews = views.filter((view) =>
    `${view.label} ${view.description}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const solution = results?.data_processing.solusi ?? reference.solution;
  const scenarioSolution = results?.progres3.solusi_skenario ?? reference.scenarioSolution;
  const modelCost = results?.data_processing.biaya_model ?? reference.modelCost;
  const scenarioCost = results?.progres3.biaya_skenario ?? reference.scenarioCost;
  const retailCost = results?.data_processing.biaya_eceran ?? reference.retailCost;
  const workflowStages = [
    {
      id: 'model_spl',
      title: 'Model SPL',
      detail: 'Menyusun sistem persamaan tarif poster, brosur, dan X-Banner.',
      result: `Solusi: poster ${formatRp(solution[0])}, brosur/lembar ${formatRp(solution[1])}, X-Banner ${formatRp(solution[2])}. Biaya model ${formatRp(modelCost)}.`,
      icon: BarChart3,
    },
    {
      id: 'progres3_primagraphia',
      title: 'Progres 3 · Eliminasi Gauss',
      detail: 'Melakukan OBE, substitusi balik, lalu menguji solusi.',
      result: `Skenario paket +10%: X-Banner ${formatRp(scenarioSolution[2])}; biaya model ${formatRp(scenarioCost)}; biaya eceran ${formatRp(retailCost)}.`,
      icon: CheckCircle2,
    },
    {
      id: 'olah_data',
      title: 'Olah data',
      detail: 'Menyusun kuantitas pesanan dan nilai model.',
      result: `3 produk · kuantitas 1 / 500 / 2 · total model ${formatRp(modelCost)} · total eceran ${formatRp(retailCost)}.`,
      icon: Layers3,
    },
    {
      id: 'progres4_primagraphia',
      title: 'Progres 4',
      detail: 'Merender grafik tarif hanya saat diminta.',
      result: visualizationsDownloaded
        ? '4 grafik PNG diunduh: 2 grafik tarif/biaya dari Progres 4 dan 2 dari olah data.'
        : 'Menyiapkan 4 grafik PNG (2 Progres 4 + 2 olah data); tekan “Unduh grafik Python” untuk membuatnya.',
      icon: BarChart3,
    },
    {
      id: 'monte_carlo',
      title: 'Mesin Monte Carlo',
      detail: 'Mengestimasi distribusi laba untuk skenario terpilih.',
      result: results
        ? `${results.simulation_count.toLocaleString('id-ID')} iterasi · laba rata-rata ${formatRp(results.monte_carlo_summary.mean_profit)} · peluang profit ${results.monte_carlo_summary.profit_probability.toFixed(1)}%.`
        : 'Belum ada hasil; jalankan simulasi untuk menghitung laba dan peluang profit.',
      icon: Activity,
    },
  ];

  return (
    <div
      className="gd-app"
      data-theme="dark"
      ref={rootRef}
      style={{ '--gd-panel-frost': `${Math.max(0, Math.min(36, panelFrost))}px` } as CSSProperties}
    >
      <LiquidCursor />
      <div className="gd-atmosphere gd-atmosphere-one" aria-hidden="true" />
      <div className="gd-atmosphere gd-atmosphere-two" aria-hidden="true" />
      <div className="gd-layout">
        <aside className="gd-sidebar glass-panel" aria-label={`${workspaceName} workspace navigation`}>
          <nav className="gd-side-nav" aria-label="Workspace views">
            <span
              className="gd-side-nav-lens"
              aria-hidden="true"
              style={{ transform: `translateY(${activeViewIndex * 53}px)` }}
            />
            {views.map(({ id, label, icon: Icon }) => (
              <a
                href={`#${id}`}
                key={id}
                className={`gd-nav-link ${activeView === id ? 'is-active' : ''}`}
                aria-current={activeView === id ? 'page' : undefined}
                aria-label={label}
                title={label}
                onClick={(event) => { event.preventDefault(); changeView(id); }}
              >
                <Icon size={19} aria-hidden="true" />
                <span className="gd-nav-tooltip" aria-hidden="true">{label}</span>
              </a>
            ))}
          </nav>
        </aside>

        <main className="gd-main">
          <header className="gd-topbar glass-panel">
            <div className="gd-mobile-brand"><span className="gd-brand-mark"><Layers3 size={18} /></span><strong>PrimaGraphia</strong></div>
            <div className="gd-top-context"><span>{workspaceName}</span><ChevronRight size={13} /><strong>{currentView.label}</strong></div>
            <button className="gd-search-trigger" type="button" onClick={() => setSearchOpen(true)} aria-label="Cari tampilan">
              <Search size={15} /><span>Cari tampilan atau modul...</span><kbd><Command size={11} /> K</kbd>
            </button>
            <div className="gd-top-actions">
              <div className="gd-notice-wrap">
                <button className="gd-icon-button" type="button" aria-label="Notifikasi workflow" onClick={() => { setNoticeOpen((open) => !open); setNoticeRead(true); }}>
                  <Bell size={16} />{results && !noticeRead && <i className="gd-notice-dot" />}
                </button>
                {noticeOpen && (
                  <div className="gd-notice-popover">
                    <strong>Status terbaru</strong>
                    <p>{results ? 'Simulasi terakhir selesai; grafik Progres 4 dapat dirender sesuai permintaan.' : 'Jalankan simulasi untuk memproses workflow backend.'}</p>
                    <button type="button" onClick={() => { changeView('operations'); setNoticeOpen(false); }}>Lihat workflow <ArrowRight size={13} /></button>
                  </div>
                )}
              </div>
              <span className="gd-user-avatar" aria-label="Pengguna workspace">PG</span>
            </div>
          </header>

          <div className="gd-stage glass-panel">
            <div className="gd-stage-scroll">
              <div className="gd-page-heading" data-gd-enter>
                <div>
                  <div className="gd-eyebrow"><span />MONTE CARLO PROFIT ENGINE</div>
                  <h1>{activeView === 'command' ? <>Ruang kendali <em>profit.</em></> : currentView.label}</h1>
                  <p>{activeView === 'command' ? 'Ubah data operasional menjadi keputusan bisnis yang lebih pasti.' : currentView.description}</p>
                </div>
                <div className="gd-heading-actions">
                  {results && <span className="gd-result-tag"><CheckCircle2 size={13} />Simulasi tersedia</span>}
                  <button className="gd-export-button" type="button" onClick={exportResult} disabled={!results}>
                    <Download size={14} />Ekspor CSV
                  </button>
                </div>
              </div>

              {activeView === 'command' && (
                <div className="gd-view-content">
                  <div className="gd-metrics-row">
                    <MetricTile label="Biaya model dasar" value={formatRp(results?.base_data.biaya_awal ?? reference.modelCost)} detail="SPL tervalidasi · 3 variabel" icon={Layers3} />
                    <MetricTile label="Harga paket acuan" value={formatRp(reference.packagePrice)} detail="Paket UKM A · katalog" icon={ArrowUpRight} tone="teal" />
                    <MetricTile label="Biaya eceran" value={formatRp(results?.progres3.biaya_eceran ?? reference.retailCost)} detail="Pesanan 1 / 500 / 2" icon={ArrowDownRight} />
                    <MetricTile label="Tahap simulasi" value={results ? `${results.workflow.filter((item) => item.status === 'complete').length + (visualizationsDownloaded ? 1 : 0)} / 5` : 'Siap'} detail={results ? 'Render grafik dapat dijalankan terpisah' : 'Menunggu simulasi pertama'} icon={Cpu} tone={results ? 'teal' : 'neutral'} />
                  </div>

                  <div className="gd-command-grid">
                    <GlassPanel className="gd-simulation-panel">
                      <div className="gd-panel-heading">
                        <div><span className="gd-panel-kicker"><Sparkles size={12} />SIMULATION CONFIG</span><h2>Atur skenario laba</h2><p>Jalankan model Python dengan variasi harga dan biaya.</p></div>
                        <span className="gd-heading-icon"><Settings2 size={17} /></span>
                      </div>
                      <SimForm onSimulate={runSimulation} loading={loading} />
                      {error && (
                        <div className="gd-error" role="alert">
                          {error}
                          {error.includes('tidak dapat dijangkau') && (
                            <p>Pastikan API Python aktif dari folder <code>D:\ProjekAlin\Python</code> dengan perintah <code>python -m uvicorn api:app --host 127.0.0.1 --port 8000</code>.</p>
                          )}
                        </div>
                      )}
                      <div className="gd-panel-foot"><span>i</span>Simulasi memasukkan variasi biaya operasional ±2%.</div>
                    </GlassPanel>

                    <GlassPanel className={`gd-results-panel ${loading ? 'is-loading' : ''}`}>
                      <div className="gd-panel-heading gd-results-heading">
                        <div><span className="gd-panel-kicker gd-kicker-teal"><Activity size={12} />HASIL SIMULASI</span><h2>{results ? 'Distribusi peluang laba' : 'Siap dianalisis'}</h2></div>
                        <span className={`gd-state-pill ${results ? 'is-ready' : ''}`}><i />{loading ? 'Menghitung' : results ? 'Terbaru' : 'Menunggu'}</span>
                      </div>
                      {results ? <ResultsChart data={results} /> : (
                        <div className="gd-empty-state">
                          <div className="gd-empty-bars"><i /><i /><i /><i /><i /><span><Sparkles size={17} /></span></div>
                          <strong>Hasilmu akan muncul di sini</strong>
                          <p>Jalankan simulasi untuk melihat peluang profit,<br />skenario harga, dan laba optimal.</p>
                        </div>
                      )}
                    </GlassPanel>
                  </div>
                  <div className="gd-source-note"><span className="gd-source-dot" />Data acuan: model SPL PrimaGraphia · poster, brosur, dan X-Banner</div>
                  <motion.section
                    className="gd-team-section"
                    aria-labelledby="gd-team-title"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <header className="gd-team-heading">
                      <span className="gd-team-badge"><Sparkles size={12} />TIM PENGEMBANG</span>
                      <h2 id="gd-team-title">Kenali orang-orang di balik PrimaGraphia</h2>
                      <p>Kolaborasi teknologi, pemodelan, dan desain yang menyatukan pengalaman PrimaGraphia.</p>
                    </header>
                    <InteractivePhotoStack
                      className="gd-team-photo-stack"
                      items={creators.map(({ name, photo, imagePosition }) => ({
                        name,
                        src: photo,
                        imagePosition,
                      }))}
                      title="Arahkan kursor atau ketuk foto untuk memilih anggota"
                      onItemActivate={(item) => {
                        const creator = creators.find((member) => member.name === item.name);
                        if (creator) setSelectedCreator(creator);
                      }}
                    />
                  </motion.section>
                </div>
              )}

              {activeView === 'trends' && (
                <div className="gd-view-content gd-trends-view">
                  <div className="gd-metrics-row gd-metrics-three">
                    <MetricTile label="Laba rata-rata" value={results ? formatRp(results.monte_carlo_summary.mean_profit) : '—'} detail={results ? `${results.simulation_count.toLocaleString('id-ID')} iterasi` : 'Jalankan simulasi dahulu'} icon={TrendingUp} tone="teal" />
                    <MetricTile label="Laba maksimum" value={results ? formatRp(results.monte_carlo_summary.max_profit) : '—'} detail={results ? `Median ${formatRp(results.monte_carlo_summary.median_profit)}` : 'Belum ada data simulasi'} icon={ArrowUpRight} />
                    <MetricTile label="Peluang profit" value={results ? `${results.monte_carlo_summary.profit_probability.toFixed(1)}%` : '—'} detail={results ? 'Probabilitas hasil > Rp0' : 'Menunggu hasil Monte Carlo'} icon={CheckCircle2} tone="teal" />
                  </div>
                  <div className="gd-trends-grid">
                    <GlassPanel className="gd-distribution-panel">
                      <div className="gd-panel-heading"><div><span className="gd-panel-kicker gd-kicker-teal"><Activity size={12} />PROFIT DISTRIBUTION</span><h2>Rentang hasil Monte Carlo</h2><p>Distribusi laba bersih pada setiap iterasi.</p></div></div>
                      {results ? <ResultsChart data={results} /> : <div className="gd-empty-inline"><BarChart3 size={22} /><span>Distribusi akan tampil setelah simulasi pertama.</span></div>}
                    </GlassPanel>
                    <GlassPanel className="gd-scenario-panel">
                      <div className="gd-panel-heading"><div><span className="gd-panel-kicker"><Layers3 size={12} />PRICE SCENARIOS</span><h2>Biaya per pesanan</h2><p>Perbandingan berdasarkan hasil Progres 3.</p></div></div>
                      <ScenarioChart data={results} />
                      <div className="gd-scenario-legend"><span><i className="tone-teal" />Model awal</span><span><i className="tone-coral" />Paket A +10%</span><span><i className="tone-ochre" />Harga eceran</span></div>
                      <p className="gd-chart-footnote">{results ? 'Hasil dari workflow Python terakhir.' : 'Nilai acuan dari model_spl dan Progres 3.'}</p>
                    </GlassPanel>
                  </div>
                  {results && (
                    <div className="gd-insight-strip"><span><Sparkles size={15} /></span><p><strong>Harga optimal teramati</strong> {formatRp(results.monte_carlo_summary.optimal_price)} dengan estimasi biaya {formatRp(results.monte_carlo_summary.optimal_cost)}.</p></div>
                  )}
                </div>
              )}

              {activeView === 'metrics' && (
                <div className="gd-view-content gd-model-view">
                  <div className="gd-metrics-row gd-metrics-three">
                    <MetricTile label="Biaya paket model" value={formatRp(results?.base_data.biaya_awal ?? reference.modelCost)} detail="Kuantitas 1 / 500 / 2" icon={Layers3} tone="teal" />
                    <MetricTile label="Harga X-Banner model" value={formatRp(results?.data_processing.solusi[2] ?? reference.solution[2])} detail="Solusi SPL awal" icon={BarChart3} />
                    <MetricTile label="X-Banner skenario +10%" value={formatRp(results?.progres3.solusi_skenario[2] ?? reference.scenarioSolution[2])} detail="Paket UKM A naik 10%" icon={ArrowUpRight} />
                  </div>
                  <GlassPanel className="gd-matrix-panel">
                    <div className="gd-panel-heading"><div><span className="gd-panel-kicker"><CalculatorIcon />LINEAR SYSTEM MODEL</span><h2>Matriks augmented SPL</h2><p>Koefisien model untuk pesanan katalog PrimaGraphia.</p></div><span className="gd-determinant">det(A) = 500</span></div>
                    <ModelTable data={results} />
                    <div className="gd-solution-summary">
                      <div><span>Poster</span><strong>{formatRp(results?.data_processing.solusi[0] ?? reference.solution[0])}</strong></div>
                      <div><span>Brosur / lembar</span><strong>{formatRp(results?.data_processing.solusi[1] ?? reference.solution[1])}</strong></div>
                      <div><span>X-Banner / unit</span><strong>{formatRp(results?.data_processing.solusi[2] ?? reference.solution[2])}</strong></div>
                    </div>
                  </GlassPanel>
                  <div className="gd-model-foot"><CheckCircle2 size={15} /><span><strong>Validasi model</strong> Eliminasi Gauss, solver NumPy, dan hasil manual dibandingkan oleh modul Progres 3.</span></div>
                  <GlassPanel className="gd-gauss-doc">
                    <div className="gd-panel-heading">
                      <div><span className="gd-panel-kicker gd-kicker-teal"><Sparkles size={12} />DOKUMENTASI METODE</span><h2>Eliminasi Gauss pada proyek ini</h2><p>Dari sistem persamaan tarif hingga biaya pesanan.</p></div>
                    </div>
                    <p className="gd-gauss-intro">Eliminasi Gauss menyelesaikan sistem linear <strong>A x = b</strong> dengan operasi baris elementer. Operasi tersebut mengubah matriks augmented menjadi bentuk segitiga atas tanpa mengubah solusi; nilai variabel lalu dihitung dengan substitusi balik.</p>
                    <div className="gd-gauss-model">
                      <div><strong>Variabel</strong><span>x1 = tarif poster</span><span>x2 = tarif brosur per lembar</span><span>x3 = tarif X-Banner</span></div>
                      <div><strong>Persamaan acuan</strong><code>x1 = 38.700</code><code>500x2 = 310.000</code><code>x1 + 500x2 + x3 = 378.925</code></div>
                    </div>
                    <ol className="gd-gauss-steps">
                      <li><span>1</span><div><strong>Bentuk matriks augmented [A | b]</strong><code>[1  0    0 | 38.700] · [0  500  0 | 310.000] · [1  500  1 | 378.925]</code></div></li>
                      <li><span>2</span><div><strong>Eliminasi nilai di bawah pivot pertama</strong><code>R3 ← R3 − R1  →  [0  500  1 | 340.225]</code></div></li>
                      <li><span>3</span><div><strong>Eliminasi nilai di bawah pivot kedua</strong><code>R3 ← R3 − R2  →  [0  0  1 | 30.225]</code></div></li>
                      <li><span>4</span><div><strong>Substitusi balik</strong><code>x3 = 30.225 · x2 = 310.000 / 500 = 620 · x1 = 38.700</code></div></li>
                    </ol>
                    <div className="gd-gauss-conclusion"><strong>Hubungannya dengan PrimaGraphia</strong><span>Tarif hasil SPL digunakan untuk menghitung biaya pesanan dengan kuantitas [1, 500, 2]: <b>1×38.700 + 500×620 + 2×30.225 = {formatRp(reference.modelCost)}</b>. Progres 3 menjalankan OBE dan substitusi balik; hasilnya divalidasi terhadap perkalian A·x = b, hasil manual, dan solver NumPy. Ketika Paket A naik 10%, tarif X-Banner menjadi {formatRp(reference.scenarioSolution[2])} dan biaya model menjadi {formatRp(reference.scenarioCost)}.</span></div>
                  </GlassPanel>
                </div>
              )}

              {activeView === 'operations' && (
                <div className="gd-view-content gd-operations-view">
                  <div className="gd-operation-summary">
                    <MetricTile label="Modul workflow" value="5" detail="Backend terintegrasi" icon={Cpu} tone="teal" />
                    <MetricTile label="Grafik dihasilkan" value={visualizationsDownloaded ? '4' : '0'} detail={visualizationsDownloaded ? 'Progres 4 + olah data' : 'Render sesuai permintaan'} icon={BarChart3} />
                    <MetricTile label="Simulasi terakhir" value={results ? results.simulation_count.toLocaleString('id-ID') : 'Belum ada'} detail={results ? `Faktor harga ${results.price_multiplier.toFixed(2)}×` : 'Tunggu eksekusi pertama'} icon={Activity} />
                  </div>
                  <GlassPanel className="gd-pipeline-panel">
                    <div className="gd-panel-heading"><div><span className="gd-panel-kicker gd-kicker-teal"><ClipboardList size={12} />PIPELINE STATUS</span><h2>Alur pemrosesan</h2><p>Simulasi tetap ringan; render grafik Python berjalan hanya saat diminta.</p></div>
                      <span className={`gd-state-pill ${results ? 'is-ready' : ''}`}><i />{results ? 'Simulasi selesai' : 'Siap dijalankan'}</span>
                    </div>
                    <ol className="gd-pipeline-list">
                      {workflowStages.map((stage, index) => {
                        const done = results?.workflow.some((item) => item.module === stage.id && item.status === 'complete') ?? false;
                        const ready = results?.workflow.some((item) => item.module === stage.id && item.status === 'available') ?? false;
                        const completedOnDemand = stage.id === 'progres4_primagraphia' && visualizationsDownloaded;
                        const hasReferenceResult = ['model_spl', 'progres3_primagraphia', 'olah_data'].includes(stage.id);
                        const StageIcon = stage.icon;
                        return (
                          <li className={`gd-pipeline-step ${done || completedOnDemand ? 'is-complete' : ''}`} key={stage.id}>
                            <span className="gd-pipeline-index">{done || completedOnDemand ? <CheckCircle2 size={16} /> : <StageIcon size={15} />}</span>
                            <span className="gd-pipeline-copy"><strong>{stage.title}</strong><small>{stage.detail}</small><small className="gd-pipeline-result">{stage.result}</small></span>
                            <span className="gd-pipeline-state">{done || completedOnDemand ? 'Selesai' : ready ? 'Tersedia' : hasReferenceResult && !results ? 'Acuan' : 'Siap'}</span>
                            {index < 4 && <i className="gd-pipeline-connector" />}
                          </li>
                        );
                      })}
                    </ol>
                    <div className="gd-pipeline-actions">
                      <button className="gd-run-again" type="button" onClick={() => changeView('command')}>
                        Kembali ke simulator <ArrowRight size={15} />
                      </button>
                      <button className="gd-run-again gd-chart-download" type="button" onClick={downloadVisualizations} disabled={downloadingVisualizations}>
                        <Download size={14} />{downloadingVisualizations ? 'Merender grafik…' : 'Unduh grafik Python'}
                      </button>
                    </div>
                    {visualizationError && <div className="gd-error" role="alert">{visualizationError}</div>}
                  </GlassPanel>
                </div>
              )}
            </div>
          </div>
          <footer className="gd-footer">
            <span>PRIMAGRAPHIA <i>·</i> PROFIT INTELLIGENCE</span>
            <span><i className={`gd-live-orb ${serviceStatus === 'offline' ? 'is-offline' : ''}`} />{loading ? 'Sedang menghitung' : serviceStatus === 'online' ? 'Python API terhubung' : serviceStatus === 'offline' ? 'Python API tidak terhubung' : 'Memeriksa koneksi'}</span>
          </footer>
        </main>
      </div>

      <nav className="gd-mobile-dock glass-panel" aria-label="Navigasi dashboard">
        <span
          className="gd-mobile-dock-lens"
          aria-hidden="true"
          style={{ transform: `translateX(${activeViewIndex * 100}%)` }}
        />
        {views.map(({ id, short, icon: Icon }) => (
          <button type="button" key={id} className={activeView === id ? 'is-active' : ''} onClick={() => changeView(id)} aria-current={activeView === id ? 'page' : undefined}>
            <Icon size={17} /><span>{short}</span>
          </button>
        ))}
      </nav>

      {searchOpen && (
        <div className="gd-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
          <section className="gd-search-dialog" role="dialog" aria-modal="true" aria-label="Cari tampilan dashboard">
            <header><span><Search size={17} />Cari workspace</span><button type="button" onClick={() => setSearchOpen(false)} aria-label="Tutup pencarian"><X size={17} /></button></header>
            <input autoFocus type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari model, tren, workflow..." />
            <div className="gd-search-results">
              {filteredViews.map(({ id, label, description, icon: Icon }) => (
                <button type="button" key={id} onClick={() => changeView(id)}>
                  <Icon size={17} /><span><strong>{label}</strong><small>{description}</small></span><ChevronRight size={15} />
                </button>
              ))}
              {filteredViews.length === 0 && <p>Tidak ada tampilan yang cocok.</p>}
            </div>
            <footer><span><kbd>Esc</kbd> tutup pencarian</span><span><kbd>⌘</kbd><kbd>K</kbd> buka pencarian</span></footer>
          </section>
        </div>
      )}
      <AnimatePresence>
        {selectedCreator && (
          <motion.div
            className="gd-dialog-backdrop gd-profile-backdrop"
            role="presentation"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedCreator(null);
            }}
          >
            <motion.section
              id="gd-creator-profile"
              className="gd-profile-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="gd-creator-profile-name"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }}
              transition={shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 300, damping: 26 }}
            >
              <header>
                <div>
                  <span className="gd-panel-kicker gd-kicker-teal"><Sparkles size={12} />PROFIL ANGGOTA</span>
                  <h2 id="gd-creator-profile-name">{selectedCreator.name}</h2>
                </div>
                <button type="button" autoFocus onClick={() => setSelectedCreator(null)} aria-label="Tutup profil">
                  <X size={17} />
                </button>
              </header>
              <div className="gd-team-profile-detail">
                <Image
                  className="gd-team-profile-photo"
                  src={selectedCreator.photo}
                  alt={`Foto ${selectedCreator.name}`}
                  width={520}
                  height={620}
                  style={{ objectPosition: selectedCreator.imagePosition }}
                />
                <div className="gd-team-profile-copy">
                  <p className="gd-team-profile-role">{selectedCreator.role}</p>
                  <blockquote>“{selectedCreator.quote}”</blockquote>
                  <p className="gd-team-profile-description">{selectedCreator.description}</p>
                </div>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
      <button className="gd-help-button" type="button" title="Tentang simulasi" aria-label="Tentang simulasi" onClick={() => changeView('operations')}>
        <HelpCircle size={17} />
      </button>
    </div>
  );
}

function CalculatorIcon() {
  return <span className="gd-calculator-glyph" aria-hidden="true">Σ</span>;
}
