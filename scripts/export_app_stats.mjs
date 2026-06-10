import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const blob = await FileBlob.load("Countryside Rec Stats Generated.xlsx");
const workbook = await SpreadsheetFile.importXlsx(blob);
const sheet = workbook.worksheets.getItem("Player Stats");
const values = sheet.getUsedRange(true).values;
const headers = values[0];
const rows = values.slice(1).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index]])));

await fs.writeFile("src/playerStats.json", `${JSON.stringify(rows, null, 2)}\n`, "utf8");
console.log(`Exported ${rows.length} player-season rows.`);
