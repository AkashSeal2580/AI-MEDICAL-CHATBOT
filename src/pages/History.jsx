
import {
  CalendarDays,
  FileImage,
  MessageSquare,
  Mic2,
  Search,
  Trash2,
  ChevronDown
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import {
  getHistory,
  deleteHistory,
  clearHistory
} from "../services/history";

const icons = {
  Chat: MessageSquare,
  Voice: Mic2,
  Image: FileImage
};

export default function History() {
  const [q, setQ] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [history, setHistory] = useState([]);

  const refreshHistory = () => {
    setHistory(getHistory());
  };

  useEffect(() => {
    refreshHistory();

    window.addEventListener(
      "medai-history-updated",
      refreshHistory
    );

    window.addEventListener("storage", refreshHistory);

    return () => {
      window.removeEventListener(
        "medai-history-updated",
        refreshHistory
      );

      window.removeEventListener("storage", refreshHistory);
    };
  }, []);

  const rows = useMemo(() => {
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    return history.filter(item => {
      const title = String(item.title || "").toLowerCase();
      const type = String(item.type || "").toLowerCase();
      const query = q.toLowerCase();

      const matchesSearch =
        title.includes(query) || type.includes(query);

      if (!matchesSearch) return false;

      const timestamp = Number(item.timestamp || item.id);
      const itemDate = new Date(timestamp);

      if (Number.isNaN(itemDate.getTime())) return false;

      const itemDay = new Date(
        itemDate.getFullYear(),
        itemDate.getMonth(),
        itemDate.getDate()
      );

      switch (dateFilter) {
        case "today":
          return itemDay.getTime() === today.getTime();

        case "yesterday": {
          const yesterday = new Date(today);
          yesterday.setDate(today.getDate() - 1);
          return itemDay.getTime() === yesterday.getTime();
        }

        case "7days": {
          const start = new Date(today);
          start.setDate(today.getDate() - 6);
          return itemDate >= start;
        }

        case "30days": {
          const start = new Date(today);
          start.setDate(today.getDate() - 29);
          return itemDate >= start;
        }

        case "custom": {
          if (!customStart || !customEnd) return true;

          const start = new Date(customStart + "T00:00:00");
          const end = new Date(customEnd + "T23:59:59.999");

          if (start > end) return false;

          return itemDate >= start && itemDate <= end;
        }

        default:
          return true;
      }
    });
  }, [history, q, dateFilter, customStart, customEnd]);

  const handleDelete = id => {
    if (!window.confirm("Delete this consultation permanently?")) {
      return;
    }

    deleteHistory(id);
    refreshHistory();
  };

  const handleClearAll = () => {
    if (!history.length) return;

    if (
      !window.confirm(
        "Are you sure you want to delete ALL consultation history? This cannot be undone."
      )
    ) {
      return;
    }

    clearHistory();
    refreshHistory();
  };

  const dateOptions = [
    { value: "all", label: "All dates" },
    { value: "today", label: "Today" },
    { value: "yesterday", label: "Yesterday" },
    { value: "7days", label: "Last 7 days" },
    { value: "30days", label: "Last 30 days" },
    { value: "custom", label: "Custom range" }
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">HISTORY</span>
          <h1>Consultation history</h1>
          <p>Review your recent AI-assisted interactions.</p>
        </div>

        <button
          className="secondary-btn"
          onClick={handleClearAll}
          disabled={!history.length}
        >
          <Trash2 size={16} />
          Delete all
        </button>
      </div>

      <section className="panel">
        <div className="history-tools">
          <div className="search wide">
            <Search size={17} />

            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search history..."
            />
          </div>

          <div className="date-filter">
            <CalendarDays size={16} />

            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
            >
              {dateOptions.map(option => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </select>

            <ChevronDown size={15} />
          </div>
        </div>

        {dateFilter === "custom" && (
          <div className="custom-date-filter">
            <label>
              From
              <input
                type="date"
                value={customStart}
                onChange={e => setCustomStart(e.target.value)}
              />
            </label>

            <label>
              To
              <input
                type="date"
                value={customEnd}
                min={customStart || undefined}
                onChange={e => setCustomEnd(e.target.value)}
              />
            </label>
          </div>
        )}

        <div className="history-count">
          Showing {rows.length} of {history.length} consultations
        </div>

        <div className="table history-table">
          <div className="table-row table-header">
            <span>CONSULTATION</span>
            <span>TYPE</span>
            <span>DATE</span>
            <span>STATUS</span>
            <span>ACTION</span>
          </div>

          {rows.map(row => {
            const Icon = icons[row.type] || MessageSquare;

            return (
              <div className="table-row" key={row.id}>
                <span className="history-name">
                  <span className="table-icon">
                    <Icon size={17} />
                  </span>
                  <b>{row.title}</b>
                </span>

                <span>{row.type}</span>

                <span>
                  {row.date ||
                    new Date(Number(row.timestamp || row.id)).toLocaleString()}
                </span>

                <span className="status">
                  {row.status}
                </span>

                <span>
                  <button
                    className="history-delete-btn"
                    title="Delete consultation"
                    onClick={() => handleDelete(row.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </span>
              </div>
            );
          })}

          {rows.length === 0 && (
            <div className="history-empty">
              <Search size={28} />
              <h3>No consultations found</h3>
              <p>Try changing your search or date filter.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
