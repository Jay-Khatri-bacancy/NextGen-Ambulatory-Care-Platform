"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import CustomDatePicker from "@/components/custom-date-picker";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

type ChartPoint = { label: string; value: number };

type TableRow = {
  id: string;
  patientName: string;
  providerName: string;
  status: string;
  reason: string;
  appointmentAt: string;
};

type DashboardProps = {
  monthlyAnalytics: ChartPoint[];
  userActivity: ChartPoint[];
  categoryDistribution: ChartPoint[];
  tableRows: TableRow[];
  errorMessage?: string;
};

type SortKey = "patientName" | "providerName" | "status" | "appointmentAt";
type NotifyType = "success" | "error" | "warning" | "info";
type Notify = { type: NotifyType; message: string } | null;
type TableDensity = "comfortable" | "compact";
type TableMode = "table" | "cards";
type ColumnKey = "patientName" | "providerName" | "status" | "appointmentAt" | "reason";

const pageSize = 6;

const columnOrder: ColumnKey[] = ["patientName", "providerName", "status", "appointmentAt", "reason"];

const columnLabels: Record<ColumnKey, string> = {
  patientName: "Patient",
  providerName: "Provider",
  status: "Status",
  appointmentAt: "Date",
  reason: "Reason",
};

const initialWidths: Record<ColumnKey, number> = {
  patientName: 190,
  providerName: 180,
  status: 140,
  appointmentAt: 180,
  reason: 260,
};

function byDirection<T extends string | number>(a: T, b: T, dir: "asc" | "desc") {
  if (a < b) return dir === "asc" ? -1 : 1;
  if (a > b) return dir === "asc" ? 1 : -1;
  return 0;
}

function sortLabel(sortKey: SortKey, key: SortKey, dir: "asc" | "desc") {
  if (sortKey !== key) return "none";
  return dir === "asc" ? "ascending" : "descending";
}

function parseDateInput(value: string | null): Date | null {
  if (!value) return null;
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toDateInput(value: Date | null) {
  if (!value) return "";
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, "0");
  const day = `${value.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parsePage(value: string | null) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function toStatusTone(status: string) {
  const s = status.toLowerCase();
  if (s.includes("completed") || s.includes("approved")) return "ok";
  if (s.includes("cancel") || s.includes("denied")) return "bad";
  if (s.includes("pending") || s.includes("review")) return "warn";
  return "info";
}

export default function ModernAdminDashboard({
  monthlyAnalytics,
  userActivity,
  categoryDistribution,
  tableRows,
  errorMessage,
}: DashboardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [sortKey, setSortKey] = useState<SortKey>((searchParams.get("sort") as SortKey) || "appointmentAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">(searchParams.get("dir") === "asc" ? "asc" : "desc");
  const [page, setPage] = useState(parsePage(searchParams.get("page")));
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get("status") || "All");
  const [dateFrom, setDateFrom] = useState<Date | null>(parseDateInput(searchParams.get("from")));
  const [dateTo, setDateTo] = useState<Date | null>(parseDateInput(searchParams.get("to")));

  const [tableMode, setTableMode] = useState<TableMode>("table");
  const [density, setDensity] = useState<TableDensity>("comfortable");
  const [visibleCols, setVisibleCols] = useState<Record<ColumnKey, boolean>>({
    patientName: true,
    providerName: true,
    status: true,
    appointmentAt: true,
    reason: true,
  });
  const [colWidths, setColWidths] = useState<Record<ColumnKey, number>>(initialWidths);
  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>({});
  const [removedRows, setRemovedRows] = useState<Record<string, boolean>>({});
  const [statusOverride, setStatusOverride] = useState<Record<string, string>>({});

  const [notify, setNotify] = useState<Notify>(null);
  const [tableLoading, setTableLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);
  const [columnPanelOpen, setColumnPanelOpen] = useState(false);

  const resizeRef = useRef<{ key: ColumnKey; startX: number; startWidth: number } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setChartLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const begin = setTimeout(() => setTableLoading(true), 0);
    const done = setTimeout(() => setTableLoading(false), 260);
    return () => {
      clearTimeout(begin);
      clearTimeout(done);
    };
  }, [search, sortKey, sortDir, page, statusFilter, dateFrom, dateTo, tableMode, density]);

  useEffect(() => {
    if (!notify) return;
    const t = setTimeout(() => setNotify(null), 2600);
    return () => clearTimeout(t);
  }, [notify]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (search.trim()) params.set("q", search.trim());
    else params.delete("q");

    params.set("sort", sortKey);
    params.set("dir", sortDir);
    params.set("page", String(page));

    if (statusFilter === "All") params.delete("status");
    else params.set("status", statusFilter);

    if (dateFrom) params.set("from", toDateInput(dateFrom));
    else params.delete("from");

    if (dateTo) params.set("to", toDateInput(dateTo));
    else params.delete("to");

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [dateFrom, dateTo, page, pathname, router, search, searchParams, sortDir, sortKey, statusFilter]);

  useEffect(() => {
    const onMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      const { key, startX, startWidth } = resizeRef.current;
      const delta = ev.clientX - startX;
      const next = Math.max(100, startWidth + delta);
      setColWidths((prev) => ({ ...prev, [key]: next }));
    };

    const onUp = () => {
      resizeRef.current = null;
      document.body.style.cursor = "";
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const baseRows = useMemo(() => {
    return tableRows
      .filter((row) => !removedRows[row.id])
      .map((row) => ({
        ...row,
        status: statusOverride[row.id] ?? row.status,
      }));
  }, [removedRows, statusOverride, tableRows]);

  const statuses = useMemo(() => {
    const values = Array.from(new Set(baseRows.map((x) => x.status)));
    return ["All", ...values];
  }, [baseRows]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return baseRows.filter((row) => {
      const matchText = !query
        || row.patientName.toLowerCase().includes(query)
        || row.providerName.toLowerCase().includes(query)
        || row.status.toLowerCase().includes(query)
        || row.reason.toLowerCase().includes(query);

      const matchStatus = statusFilter === "All" ? true : row.status === statusFilter;

      const rowTime = new Date(row.appointmentAt).getTime();
      const fromOk = dateFrom ? rowTime >= new Date(dateFrom.getFullYear(), dateFrom.getMonth(), dateFrom.getDate()).getTime() : true;
      const toOk = dateTo ? rowTime <= new Date(dateTo.getFullYear(), dateTo.getMonth(), dateTo.getDate(), 23, 59, 59, 999).getTime() : true;

      return matchText && matchStatus && fromOk && toOk;
    });
  }, [baseRows, dateFrom, dateTo, search, statusFilter]);

  const sortedRows = useMemo(() => {
    return [...filteredRows].sort((a, b) => {
      if (sortKey === "appointmentAt") {
        return byDirection(new Date(a.appointmentAt).getTime(), new Date(b.appointmentAt).getTime(), sortDir);
      }
      return byDirection(a[sortKey], b[sortKey], sortDir);
    });
  }, [filteredRows, sortDir, sortKey]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const pageRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const selectedCount = useMemo(
    () => sortedRows.filter((row) => selectedRows[row.id]).length,
    [selectedRows, sortedRows],
  );

  const hasChartData = monthlyAnalytics.length > 0 || userActivity.length > 0 || categoryDistribution.length > 0;

  const kpis = useMemo(() => {
    const total = baseRows.length;
    const completed = baseRows.filter((r) => r.status.toLowerCase().includes("completed")).length;
    const pending = baseRows.filter((r) => r.status.toLowerCase().includes("pending") || r.status.toLowerCase().includes("review")).length;
    const activeProviders = new Set(baseRows.map((r) => r.providerName)).size;
    return [
      { label: "Total Appointments", value: String(total), trend: `${Math.max(1, Math.round(total * 0.16))}%` },
      { label: "Completed", value: String(completed), trend: "+8.4%" },
      { label: "Pending", value: String(pending), trend: "-2.1%" },
      { label: "Active Providers", value: String(activeProviders), trend: "+4" },
    ];
  }, [baseRows]);

  const lineData = {
    labels: monthlyAnalytics.map((x) => x.label),
    datasets: [
      {
        label: "Monthly analytics",
        data: monthlyAnalytics.map((x) => x.value),
        fill: true,
        borderColor: "#0ea5a2",
        backgroundColor: "rgba(14, 165, 162, 0.12)",
        pointRadius: 3,
        tension: 0.35,
      },
    ],
  };

  const barData = {
    labels: userActivity.map((x) => x.label),
    datasets: [
      {
        label: "User activity",
        data: userActivity.map((x) => x.value),
        borderRadius: 8,
        backgroundColor: ["#0ea5e9", "#22c55e", "#14b8a6", "#6366f1", "#06b6d4", "#f59e0b", "#ef4444"],
      },
    ],
  };

  const pieData = {
    labels: categoryDistribution.map((x) => x.label),
    datasets: [
      {
        label: "Category distribution",
        data: categoryDistribution.map((x) => x.value),
        backgroundColor: ["#0ea5a2", "#0ea5e9", "#8b5cf6", "#22c55e", "#f59e0b", "#ef4444"],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 900,
      easing: "easeOutQuart" as const,
    },
    plugins: {
      legend: {
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          font: { size: 10 },
        },
      },
      tooltip: {
        mode: "nearest" as const,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 10 },
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          font: { size: 10 },
        },
      },
    },
  };

  const onSort = (next: SortKey) => {
    if (sortKey === next) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(next);
    setSortDir("asc");
  };

  const exportCsv = () => {
    const lines = [
      "Patient,Provider,Status,Date,Reason",
      ...sortedRows.map((row) => {
        const date = new Date(row.appointmentAt).toLocaleString();
        const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
        return [esc(row.patientName), esc(row.providerName), esc(row.status), esc(date), esc(row.reason)].join(",");
      }),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = "appointments.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(href);

    setNotify({ type: "success", message: "CSV exported successfully." });
  };

  const exportPdf = () => {
    const htmlRows = sortedRows
      .map(
        (row) => `<tr>
      <td>${row.patientName}</td>
      <td>${row.providerName}</td>
      <td>${row.status}</td>
      <td>${new Date(row.appointmentAt).toLocaleString()}</td>
      <td>${row.reason}</td>
    </tr>`,
      )
      .join("");

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setNotify({ type: "error", message: "Unable to open print window for PDF export." });
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Appointments Export</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 16px; }
            h1 { font-size: 18px; margin-bottom: 8px; }
            p { color: #334155; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th, td { border: 1px solid #cbd5e1; padding: 6px; font-size: 12px; text-align: left; }
            th { background: #e2e8f0; }
          </style>
        </head>
        <body>
          <h1>Appointments Export</h1>
          <p>Generated ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr><th>Patient</th><th>Provider</th><th>Status</th><th>Date</th><th>Reason</th></tr>
            </thead>
            <tbody>${htmlRows}</tbody>
          </table>
          <script>window.onload = function(){ window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();

    setNotify({ type: "info", message: "Print dialog opened. Save as PDF to complete export." });
  };

  const onToggleColumn = (key: ColumnKey) => {
    const visibleCount = columnOrder.filter((col) => visibleCols[col]).length;
    if (visibleCols[key] && visibleCount === 1) {
      setNotify({ type: "warning", message: "At least one column must stay visible." });
      return;
    }

    setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectedVisiblePageRows = pageRows.filter((row) => selectedRows[row.id]);
  const allPageSelected = pageRows.length > 0 && selectedVisiblePageRows.length === pageRows.length;

  const toggleSelectAllPage = () => {
    setSelectedRows((prev) => {
      const next = { ...prev };
      if (allPageSelected) {
        pageRows.forEach((row) => {
          delete next[row.id];
        });
      } else {
        pageRows.forEach((row) => {
          next[row.id] = true;
        });
      }
      return next;
    });
  };

  const toggleRowSelect = (id: string) => {
    setSelectedRows((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  };

  const clearSelection = () => {
    setSelectedRows({});
    setNotify({ type: "info", message: "Selection cleared." });
  };

  const bulkComplete = () => {
    const ids = Object.keys(selectedRows).filter((id) => selectedRows[id]);
    if (!ids.length) {
      setNotify({ type: "warning", message: "Select rows to run bulk action." });
      return;
    }

    setStatusOverride((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = "Completed";
      });
      return next;
    });
    setSelectedRows({});
    setNotify({ type: "success", message: `${ids.length} rows marked as completed.` });
  };

  const bulkRemove = () => {
    const ids = Object.keys(selectedRows).filter((id) => selectedRows[id]);
    if (!ids.length) {
      setNotify({ type: "warning", message: "Select rows to remove." });
      return;
    }

    setRemovedRows((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = true;
      });
      return next;
    });
    setSelectedRows({});
    setNotify({ type: "error", message: `${ids.length} rows removed from current view.` });
  };

  const visibleColumns = columnOrder.filter((col) => visibleCols[col]);

  if (errorMessage) {
    return (
      <section className="section-card section-pad" role="alert">
        <h2 className="text-sm font-semibold text-rose-700">Data Load Error</h2>
        <p className="mt-2 text-sm text-rose-700">{errorMessage}</p>
      </section>
    );
  }

  return (
    <div className="space-y-4 dashboard-enter">
      {notify ? (
        <div className={`corner-notify ${notify.type === "success" ? "ok" : notify.type === "error" ? "fail" : notify.type === "warning" ? "warn" : "info"}`} role="status" aria-live="polite">
          {notify.message}
        </div>
      ) : null}

      <section className="kpi-grid">
        {kpis.map((kpi) => (
          <article key={kpi.label} className="kpi-card hover-lift">
            <p>{kpi.label}</p>
            <p>{kpi.value}</p>
            <span className="kpi-trend">{kpi.trend}</span>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <article className="section-card section-pad xl:col-span-1">
          <h2 className="text-sm font-semibold text-slate-900">Monthly Analytics</h2>
          <p className="text-sm text-slate-600">Line chart with smooth transition.</p>
          <div className="mt-3 h-64" aria-label="Monthly analytics line chart">
            {chartLoading ? <div className="dashboard-skeleton h-full" /> : hasChartData ? <Line data={lineData} options={chartOptions} /> : <p className="chart-empty">No chart data available.</p>}
          </div>
        </article>

        <article className="section-card section-pad xl:col-span-1">
          <h2 className="text-sm font-semibold text-slate-900">User Activity</h2>
          <p className="text-sm text-slate-600">Bar chart for weekly activity.</p>
          <div className="mt-3 h-64" aria-label="User activity bar chart">
            {chartLoading ? <div className="dashboard-skeleton h-full" /> : hasChartData ? <Bar data={barData} options={chartOptions} /> : <p className="chart-empty">No chart data available.</p>}
          </div>
        </article>

        <article className="section-card section-pad xl:col-span-1">
          <h2 className="text-sm font-semibold text-slate-900">Category Distribution</h2>
          <p className="text-sm text-slate-600">Pie chart for category split.</p>
          <div className="mt-3 h-64" aria-label="Category distribution pie chart">
            {chartLoading ? <div className="dashboard-skeleton h-full" /> : hasChartData ? <Pie data={pieData} options={{ ...chartOptions, scales: undefined }} /> : <p className="chart-empty">No chart data available.</p>}
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <article className="section-card section-pad xl:col-span-2">
          <h3 className="text-base font-bold text-slate-900">Activity Feed</h3>
          <div className="mt-2 space-y-2">
            {sortedRows.slice(0, 4).map((row) => (
              <div key={`feed-${row.id}`} className="activity-item">
                <span className={`status-dot ${toStatusTone(row.status)}`} />
                <p className="activity-copy">
                  <strong>{row.patientName}</strong> with {row.providerName} on {new Date(row.appointmentAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </article>

        <article className="section-card section-pad">
          <h3 className="text-base font-bold text-slate-900">Summary Metrics</h3>
          <div className="mt-2 summary-grid">
            <div>
              <p>Fill Rate</p>
              <strong>{baseRows.length ? `${Math.min(98, 62 + Math.round(baseRows.length / 2))}%` : "0%"}</strong>
            </div>
            <div>
              <p>Avg. Cycle</p>
              <strong>{baseRows.length ? `${(1.8 + baseRows.length / 35).toFixed(1)}d` : "0d"}</strong>
            </div>
            <div>
              <p>Risk Alerts</p>
              <strong>{Math.max(0, Math.round(baseRows.length * 0.09))}</strong>
            </div>
            <div>
              <p>Escalations</p>
              <strong>{Math.max(0, Math.round(baseRows.length * 0.04))}</strong>
            </div>
          </div>
        </article>
      </section>

      <section className="section-card section-pad">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Advanced Appointments Grid</h2>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
            <input
              type="search"
              aria-label="Search table"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search patient, provider, status..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100 sm:w-64"
            />
            <button type="button" className="btn-secondary" onClick={exportCsv}>Export CSV</button>
            <button type="button" className="btn-secondary" onClick={exportPdf}>Export PDF</button>
          </div>
        </div>

        <div className="dashboard-toolbar">
          <div className="toolbar-group">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                className={`status-chip ${statusFilter === status ? "active" : ""}`}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="toolbar-group">
            <button type="button" className="btn-secondary" onClick={() => setTableMode((m) => (m === "table" ? "cards" : "table"))}>
              {tableMode === "table" ? "Card Layout" : "Table Layout"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setDensity((d) => (d === "comfortable" ? "compact" : "comfortable"))}>
              Density: {density}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setColumnPanelOpen((v) => !v)} aria-expanded={columnPanelOpen}>
              Columns
            </button>
          </div>
        </div>

        {columnPanelOpen ? (
          <div className="column-panel">
            {columnOrder.map((col) => (
              <label key={col} className="column-toggle">
                <input type="checkbox" checked={visibleCols[col]} onChange={() => onToggleColumn(col)} />
                <span>{columnLabels[col]}</span>
              </label>
            ))}
          </div>
        ) : null}

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <CustomDatePicker
            label="From"
            value={dateFrom}
            onChange={(date) => {
              setDateFrom(date);
              setPage(1);
            }}
          />
          <CustomDatePicker
            label="To"
            value={dateTo}
            onChange={(date) => {
              setDateTo(date);
              setPage(1);
            }}
          />
        </div>

        <div className="bulk-row">
          <p>{selectedCount} selected</p>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={bulkComplete}>Mark Completed</button>
            <button type="button" className="btn-secondary" onClick={bulkRemove}>Remove</button>
            <button type="button" className="btn-secondary" onClick={clearSelection}>Clear</button>
          </div>
        </div>

        {tableLoading ? (
          <div className="table-skeleton-wrap mt-3">
            <div className="dashboard-skeleton" />
            <div className="dashboard-skeleton" />
            <div className="dashboard-skeleton" />
          </div>
        ) : tableMode === "cards" ? (
          <div className="cards-grid mt-3">
            {pageRows.length ? pageRows.map((row) => (
              <article key={row.id} className={`record-card ${selectedRows[row.id] ? "selected" : ""}`}>
                <div className="record-head">
                  <label className="record-check">
                    <input type="checkbox" checked={Boolean(selectedRows[row.id])} onChange={() => toggleRowSelect(row.id)} />
                    <span>Select</span>
                  </label>
                  <span className={`status-pill ${toStatusTone(row.status)}`}>{row.status}</span>
                </div>
                {visibleCols.patientName ? <p><strong>Patient:</strong> {row.patientName}</p> : null}
                {visibleCols.providerName ? <p><strong>Provider:</strong> {row.providerName}</p> : null}
                {visibleCols.appointmentAt ? <p><strong>Date:</strong> {new Date(row.appointmentAt).toLocaleString()}</p> : null}
                {visibleCols.reason ? <p><strong>Reason:</strong> {row.reason}</p> : null}
              </article>
            )) : <p className="chart-empty">No records found.</p>}
          </div>
        ) : (
          <div className="table-wrap mt-3">
            <table className={`data-table ${density === "compact" ? "compact" : ""}`} aria-label="Appointments data table">
              <thead>
                <tr>
                  <th style={{ width: 60 }}>
                    <input type="checkbox" aria-label="Select all visible rows" checked={allPageSelected} onChange={toggleSelectAllPage} />
                  </th>
                  {columnOrder.map((col) => visibleCols[col] ? (
                    <th
                      key={col}
                      style={{ width: colWidths[col] }}
                      aria-sort={col === "reason" ? "none" : sortLabel(sortKey, col as SortKey, sortDir)}
                    >
                      <div className="th-wrap">
                        {col === "reason" ? (
                          <span>{columnLabels[col]}</span>
                        ) : (
                          <button type="button" className="table-sort" onClick={() => onSort(col as SortKey)}>{columnLabels[col]}</button>
                        )}
                        <span
                          className="table-resizer"
                          role="separator"
                          aria-orientation="vertical"
                          onMouseDown={(ev) => {
                            resizeRef.current = { key: col, startX: ev.clientX, startWidth: colWidths[col] };
                            document.body.style.cursor = "col-resize";
                          }}
                        />
                      </div>
                    </th>
                  ) : null)}
                </tr>
              </thead>
              <tbody>
                {pageRows.length > 0 ? pageRows.map((row) => (
                  <tr key={row.id} className={selectedRows[row.id] ? "row-selected" : ""}>
                    <td>
                      <input type="checkbox" checked={Boolean(selectedRows[row.id])} onChange={() => toggleRowSelect(row.id)} aria-label={`Select ${row.patientName}`} />
                    </td>
                    {visibleCols.patientName ? <td>{row.patientName}</td> : null}
                    {visibleCols.providerName ? <td>{row.providerName}</td> : null}
                    {visibleCols.status ? <td><span className={`status-pill ${toStatusTone(row.status)}`}>{row.status}</span></td> : null}
                    {visibleCols.appointmentAt ? <td>{new Date(row.appointmentAt).toLocaleString()}</td> : null}
                    {visibleCols.reason ? <td>{row.reason}</td> : null}
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={visibleColumns.length + 1} className="text-center text-slate-500">No records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-sm">
          <p className="text-slate-600">Page {currentPage} of {totalPages}</p>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</button>
            <button type="button" className="btn-secondary" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}

