import playerStats from "./playerStats.json";

export const YEARS = Array.from({ length: 12 }, (_, index) => 2006 + index);

const COLORS = ["#e66b35", "#5b8f6a", "#d9a441", "#6c7eb5", "#a85b59", "#668c93"];

function generalPosition(detailPos) {
  if (detailPos.includes("PG") || detailPos.includes("SG")) return "G";
  if (detailPos.includes("SF") || detailPos.includes("PF")) return "F";
  return "C";
}

function initials(name) {
  const parts = name.split(" ");
  return (parts.length > 1 ? `${parts[0][0]}${parts.at(-1)[0]}` : parts[0].slice(0, 2)).toUpperCase();
}

export const playersByYear = Object.fromEntries(
  YEARS.map((year) => [
    year,
    playerStats
      .filter((row) => row.Year === year)
      .map((row, index) => ({
        id: `${year}-${row["Player Name"]}`,
        name: row["Player Name"],
        pos: generalPosition(row.Position),
        detailPos: row.Position,
        initials: initials(row["Player Name"]),
        color: COLORS[(index + year) % COLORS.length],
        pts: row.Points,
        ast: row.Assists,
        reb: row.Rebounds,
        blk: row.Blocks,
        stl: row.Steals,
        dataSource: "generated career model",
      })),
  ])
);
