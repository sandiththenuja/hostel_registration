import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const eligibleList = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "../../shared/eligible-enumbers.json"),
    "utf8"
  )
);

const eligibleEnumbers = new Set(
  eligibleList.map((e) => e.trim().toLowerCase())
);

export const isEligibleEnumber = (enumber) =>
  eligibleEnumbers.has(
    String(enumber ?? "").trim().toLowerCase()
  );


