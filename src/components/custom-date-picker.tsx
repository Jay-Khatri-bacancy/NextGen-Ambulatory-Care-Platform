"use client";

import { useMemo, useState } from "react";

type CustomDatePickerProps = {
  label: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  error?: string;
};

const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function monthLabel(base: Date) {
  return base.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function startOfMonth(base: Date) {
  return new Date(base.getFullYear(), base.getMonth(), 1);
}

function endOfMonth(base: Date) {
  return new Date(base.getFullYear(), base.getMonth() + 1, 0);
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function buildDays(viewDate: Date) {
  const start = startOfMonth(viewDate);
  const end = endOfMonth(viewDate);
  const firstWeekday = start.getDay();
  const daysInMonth = end.getDate();

  const cells: Array<Date | null> = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), d));

  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function CustomDatePicker({ label, value, onChange, error }: CustomDatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value ?? new Date());

  const dayCells = useMemo(() => buildDays(viewDate), [viewDate]);

  const selectDate = (date: Date) => {
    onChange(date);
    setOpen(false);
  };

  return (
    <div className="date-picker-wrap">
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">{label}</label>
      <button
        type="button"
        className={`date-picker-trigger ${error ? "date-picker-error" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {value ? value.toLocaleDateString() : "Select date"}
      </button>

      {open ? (
        <div className="date-picker-popover" role="dialog" aria-label="Custom calendar">
          <div className="date-picker-head">
            <button type="button" onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}>Prev</button>
            <strong>{monthLabel(viewDate)}</strong>
            <button type="button" onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}>Next</button>
          </div>
          <div className="date-grid">
            {weekDays.map((w) => (
              <span key={w} className="date-week">{w}</span>
            ))}
            {dayCells.map((day, idx) => (
              <button
                key={`${day?.toISOString() ?? "empty"}-${idx}`}
                type="button"
                disabled={!day}
                className={`date-day ${day && value && sameDay(day, value) ? "active" : ""}`}
                onClick={() => day && selectDate(day)}
              >
                {day ? day.getDate() : ""}
              </button>
            ))}
          </div>
          <button type="button" className="date-clear" onClick={() => onChange(null)}>Clear</button>
        </div>
      ) : null}

      {error ? <p className="field-error" role="alert">{error}</p> : null}
    </div>
  );
}
