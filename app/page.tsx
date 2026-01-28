"use client";

import { useEffect, useMemo, useState } from "react";

type Row = {
  player_name: string;
  top20_prob_model: number;
  top20_fair_odds_dec: number;
  market_odds_best_dec: number;
  market_book_best: string;
  edge_prob: number;
  value_flag: boolean;
  bet_flag: boolean;
  sg_app?: number;
  sg_ott?: number;
  sg_arg?: number;
  sg_putt?: number;
  total_fit_adjustment?: number;
  total_course_history_adjustment?: number;
  std_deviation?: number;
};

function num(x: unknown): number {
  const v = Number(x);
  return Number.isFinite(v) ? v : NaN;
}

export default function Page() {
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [onlyBets, setOnlyBets] = useState(true);
  const [minEdgePct, setMinEdgePct] = useState(1.0); // %
  const [sortKey, setSortKey] = useState<"edge" | "prob" | "odds">("edge");

  useEffect(() => {
    fetch("/results.json", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setRows(d));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minEdge = minEdgePct / 100;

    const base = rows
      .filter((r) => (q ? r.player_name?.toLowerCase().includes(q) : true))
      .filter((r) => (onlyBets ? !!r.bet_flag : true))
      .filter((r) => num(r.edge_prob) >= minEdge);

    const sorted = [...base].sort((a, b) => {
      if (sortKey === "edge") return num(b.edge_prob) - num(a.edge_prob);
      if (sortKey === "prob") return num(b.top20_prob_model) - num(a.top20_prob_model);
      return num(b.market_odds_best_dec) - num(a.market_odds_best_dec);
    });

    return sorted;
  }, [rows, search, onlyBets, minEdgePct, sortKey]);

  return (
    <main style={{ padding: 24, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Top-20 Value Screen</h1>
      <div style={{ opacity: 0.7, marginBottom: 16 }}>
        Showing {filtered.length} of {rows.length}
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <input
          placeholder="Search player"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: 8, border: "1px solid #ccc", borderRadius: 8, minWidth: 220 }}
        />

        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          Min edge (%)
          <input
            type="number"
            step="0.25"
            value={minEdgePct}
            onChange={(e) => setMinEdgePct(Number(e.target.value))}
            style={{ padding: 8, border: "1px solid #ccc", borderRadius: 8, width: 110 }}
          />
        </label>

        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input type="checkbox" checked={onlyBets} onChange={(e) => setOnlyBets(e.target.checked)} />
          Only bet_flag
        </label>

        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          Sort
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as any)}
            style={{ padding: 8, border: "1px solid #ccc", borderRadius: 8 }}
          >
            <option value="edge">Edge</option>
            <option value="prob">Model P(Top20)</option>
            <option value="odds">Best market odds</option>
          </select>
        </label>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              {[
                "Player",
                "Model P(Top20)",
                "Model fair odds",
                "Best market odds",
                "Book",
                "Edge",
                "Bet?",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: 10,
                    borderBottom: "1px solid #ddd",
                    whiteSpace: "nowrap",
                    fontSize: 13,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.player_name}>
                <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0", whiteSpace: "nowrap" }}>
                  {r.player_name}
                </td>
                <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>
                  {(num(r.top20_prob_model) * 100).toFixed(1)}%
                </td>
                <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>
                  {num(r.top20_fair_odds_dec).toFixed(2)}
                </td>
                <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>
                  {num(r.market_odds_best_dec).toFixed(2)}
                </td>
                <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>{r.market_book_best}</td>
                <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>
                  {(num(r.edge_prob) * 100).toFixed(2)}%
                </td>
                <td style={{ padding: 10, borderBottom: "1px solid #f0f0f0" }}>{r.bet_flag ? "YES" : ""}</td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 14, opacity: 0.7 }}>
                  No rows match filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}

