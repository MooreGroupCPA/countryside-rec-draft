import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputPath = "Countryside Rec Stats Generated.xlsx";
const years = Array.from({ length: 12 }, (_, i) => 2006 + i);
const stats = ["pts", "ast", "reb", "blk", "stl"];

const players = [
  ["Jackson Moore","PG/SG","green",6.2,4.5,0.7],["Julia Ingram","PG/SG","green",7.5,5.4,1.4],
  ["Megan Ingram","PF/C","orange",8.8,2.2,4.6],["Kaylin Ingram","PG","orange",9.2,4.6,1.7],
  ["Parker Neu","SF/PF","orange",9.8,2.9,3.9],["Timothy Ingram","SF/PF/C","orange",9.9,2.8,3.5],
  ["Eric Pals","SG/SF","orange",7.2,1.5,1.7],["Dan Spielvogel","PG/SG/SF","green",12.4,4.7,2.5],
  ["Dallas Bruch","C","green",3.2,1,6.8],["Eric Patten","PG/SG","green",11.5,2.1,2.7],
  ["Ryan Pandy","SG","orange",12.2,2,4.8],["Jordan Wardell","C","green",10.9,3.2,3.1],
  ["Colton Widdows","PG","green",8.4,3.2,2],["Michael Solis","PG/SG","green",4.5,2.4,null],
  ["Joe Jarczynski","PF/C","green",2.4,1.9,null],["Andrew Murphy","SF/PF","green",19.4,0.5,null],
  ["Chris Kolaxis","PG/SG/SF","green",17.5,0.9,null],["Tyler McDonald","PF/C","green",7.2,0.4,null],
  ["Sheldon Reynolds","PG/SG","green",12.9,2.5,null],["Brandon Giebel","SF/PF/C","green",7.2,2.4,null],
  ["Tyler Witz","C","green",10,0.7,null],["Casey Moore","PF/C","orange",7.5,3.5,null],
  ["Jake Newman","PG/SG","orange",12.2,2.5,null],["Ryan Cullinane","SG/SF","green",2.9,2.8,null],
  ["David Citro","SG/SF/PF/C","orange",12.3,1.5,null],["Austin Ford","SG","orange",8.3,2.4,null],
  ["Andrew Voit","SG","orange",10.6,2.5,null],["Ernest Rillman","SG/SF/PF/C","orange",13.2,2.6,null],
  ["Johnny Katopis","SG/SF","orange",9.2,2.1,null],["Julius Williams","PF/C","orange",10.3,0.8,null],
  ["Jared Syminski","SF/PF","orange",8.5,1.8,null],["Matt Wynn","SG/SF","orange",12.5,3,null],
  ["Dylan Mandakis","SG/SF","orange",12.2,2.4,null],["Tommy Hart","SG/SF/PF/C","orange",10.2,2.5,null],
  ["Abi","SG","orange",4.8,0.6,null],["Katrina","SG","orange",1.6,5.2,null],
  ["Joey Altieri","PG","orange",8.4,6.7,null],
].map(([name, position, group, pts, ast, reb]) => ({ name, position, group, pts, ast, reb }));

const explicitPeaks = {
  "Jackson Moore": { pts:18.4,ast:7.4,reb:4.1,blk:0.5,stl:2.1 },
  "Julia Ingram": { pts:18.8,ast:7.8,reb:4.4,blk:0.4,stl:2.2 },
  "Dan Spielvogel": { pts:19.2,ast:7.1,reb:5.2,blk:0.7,stl:2.0 },
  "Andrew Murphy": { pts:23.8,ast:2.2,reb:7.5,blk:1.3,stl:1.5 },
  "Chris Kolaxis": { pts:23.1,ast:2.6,reb:5.8,blk:0.8,stl:1.8 },
  "Megan Ingram": { pts:17.2,ast:3.6,reb:10.1,blk:2.2,stl:1.3 },
  "Kaylin Ingram": { pts:18.1,ast:7.2,reb:4.0,blk:0.4,stl:2.0 },
  "Parker Neu": { pts:18.4,ast:4.5,reb:8.2,blk:1.4,stl:1.7 },
  "Timothy Ingram": { pts:18.0,ast:4.7,reb:8.8,blk:1.8,stl:1.6 },
  "Tommy Hart": { pts:17.5,ast:4.2,reb:8.1,blk:1.5,stl:1.5 },
  "Julius Williams": { pts:17.8,ast:2.0,reb:10.4,blk:2.3,stl:1.1 },
  "Casey Moore": { pts:16.8,ast:4.2,reb:9.8,blk:2.0,stl:1.3 },
  "Ernest Rillman": { pts:21.4,ast:3.1,reb:5.5,blk:0.8,stl:1.2 },
  "Abi": { pts:7.1,ast:1.2,reb:2.1,blk:0.2,stl:0.7 },
  "Katrina": { pts:4.6,ast:6.6,reb:2.0,blk:0.1,stl:1.0 },
  "Joey Altieri": { pts:10.8,ast:8.8,reb:3.4,blk:0.2,stl:1.8 },
};

function primaryPosition(position) {
  const list = position.split("/");
  if (list.includes("PG")) return "PG";
  if (list.includes("C")) return "C";
  if (list.includes("PF")) return "PF";
  if (list.includes("SF")) return "SF";
  return "SG";
}

const baseByPosition = {
  PG:{reb:2.5,blk:0.2,stl:1.1}, SG:{reb:3.1,blk:0.3,stl:1.0}, SF:{reb:4.3,blk:0.6,stl:1.0},
  PF:{reb:6.1,blk:1.1,stl:0.8}, C:{reb:7.2,blk:1.5,stl:0.6},
};

const peakByPosition = {
  PG:{pts:15.2,ast:6.4,reb:3.6,blk:0.3,stl:1.7}, SG:{pts:17.0,ast:4.0,reb:4.2,blk:0.5,stl:1.5},
  SF:{pts:16.5,ast:3.8,reb:6.2,blk:0.9,stl:1.5}, PF:{pts:15.5,ast:3.1,reb:8.4,blk:1.6,stl:1.2},
  C:{pts:14.8,ast:2.6,reb:10.2,blk:2.3,stl:0.9},
};

function baseStats(player) {
  const position = primaryPosition(player.position);
  const defaults = baseByPosition[position];
  return { pts:player.pts, ast:player.ast, reb:player.reb ?? defaults.reb, blk:defaults.blk, stl:defaults.stl };
}

function peakStats(player, base) {
  if (explicitPeaks[player.name]) return explicitPeaks[player.name];
  const standard = peakByPosition[primaryPosition(player.position)];
  const groupLift = player.group === "green" ? 1.04 : 1;
  return Object.fromEntries(stats.map((stat) => {
    const projected = standard[stat] * groupLift;
    const floor = base[stat] + ({pts:2.5,ast:0.8,reb:1.2,blk:0.3,stl:0.3})[stat];
    return [stat, Math.min(stat === "pts" ? 20.2 : projected + 1.8, Math.max(projected, floor))];
  }));
}

function noise(name, year, stat) {
  const seed = [...`${name}-${year}-${stat}`].reduce((n, c) => n + c.charCodeAt(0), 0);
  return Math.sin(seed * 12.9898) * 0.18;
}

function seasonStats(player, year) {
  const base = baseStats(player);
  const peak = peakStats(player, base);
  const peakYear = player.group === "orange" ? 2014 : 2017;
  if (year === peakYear) {
    return Object.fromEntries(stats.map((stat) => [stat, Number(peak[stat].toFixed(1))]));
  }
  const t = (year - 2006) / (peakYear - 2006);
  const smooth = t * t * (3 - 2 * t);
  return Object.fromEntries(stats.map((stat) => {
    if (year === 2006 && ["pts","ast"].includes(stat)) return [stat, base[stat]];
    if (year === 2006 && stat === "reb" && player.reb !== null) return [stat, player.reb];
    const value = Math.min(peak[stat] - 0.1, base[stat] + (peak[stat] - base[stat]) * smooth + noise(player.name, year, stat));
    return [stat, Number(Math.max(0, value).toFixed(1))];
  }));
}

const rows = [];
for (const year of years) {
  for (const player of players) {
    if (player.group === "orange" && year >= 2015) continue;
    const s = seasonStats(player, year);
    rows.push([year, player.name, player.position, s.pts, s.ast, s.reb, s.blk, s.stl]);
  }
}

const workbook = Workbook.create();
const sheet = workbook.worksheets.add("Player Stats");
sheet.showGridLines = false;
sheet.getRangeByIndexes(0, 0, rows.length + 1, 8).values = [
  ["Year","Player Name","Position","Points","Assists","Rebounds","Blocks","Steals"],
  ...rows,
];

sheet.getRange(`A1:H${rows.length + 1}`).format = {
  font: { typeface:"Calibri", fontSize:10, color:"#17221B" },
  borders: { preset:"all", style:"thin", color:"#D8E0DA" },
};
sheet.getRange("A1:H1").format = {
  fill:"#173B29", font:{bold:true,color:"#FFFFFF",fontSize:11}, horizontalAlignment:"center",
};
sheet.getRange(`D2:H${rows.length + 1}`).format.numberFormat = "0.0";
sheet.getRange(`A2:A${rows.length + 1}`).format.horizontalAlignment = "center";
sheet.getRange(`C2:C${rows.length + 1}`).format.horizontalAlignment = "center";
sheet.getRange(`D2:H${rows.length + 1}`).format.horizontalAlignment = "center";
sheet.getRange("A:A").format.columnWidth = 9;
sheet.getRange("B:B").format.columnWidth = 22;
sheet.getRange("C:C").format.columnWidth = 14;
sheet.getRange("D:H").format.columnWidth = 11;
sheet.freezePanes.freezeRows(1);

for (let i = 0; i < rows.length; i++) {
  const player = players.find((p) => p.name === rows[i][1]);
  sheet.getRange(`B${i + 2}`).format.fill = player.group === "green" ? "#82DF8B" : "#F4AA82";
}

sheet.tables.add(`A1:H${rows.length + 1}`, true, "PlayerStatsTable");

const notes = workbook.worksheets.add("Generation Notes");
notes.showGridLines = false;
notes.getRange("A1:E1").merge();
notes.getRange("A1").values = [["Countryside Rec League - Generated Career Model"]];
notes.getRange("A1:E1").format = {fill:"#173B29",font:{bold:true,color:"#FFFFFF",fontSize:16},horizontalAlignment:"center"};
notes.getRange("A3:B9").values = [
  ["Model rule","Implementation"],
  ["Green players","Present 2006-2017; peak in 2017"],
  ["Orange players","Present 2006-2014; peak in 2014; absent 2015-2017"],
  ["2006 values","Existing Points, Assists, and entered Rebounds preserved"],
  ["Position logic","Bigs receive more rebounds/blocks; guards receive more assists/steals"],
  ["MVP treatment","Named MVPs receive realistic star-level peaks with role-specific strengths"],
  ["Progression","Smooth year-by-year increases with small deterministic variation"],
];
notes.getRange("A3:B3").format={fill:"#E86E35",font:{bold:true,color:"#FFFFFF"}};
notes.getRange("A3:B9").format.borders={preset:"all",style:"thin",color:"#D8E0DA"};
notes.getRange("A:A").format.columnWidth=24;
notes.getRange("B:B").format.columnWidth=72;
notes.getRange("A3:B9").format.wrapText=true;

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(JSON.stringify({ outputPath, rows: rows.length, orangeRows: rows.filter(r => players.find(p=>p.name===r[1]).group==="orange").length }));
