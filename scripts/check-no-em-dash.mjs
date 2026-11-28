import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const emDash = String.fromCodePoint(0x20_14);

const generatedNextAgentFiles = new Set(["AGENTS.md", "apps/web/AGENTS.md"]);

const normalizeFile = (file) => {
  const relative = path.isAbsolute(file)
    ? path.relative(process.cwd(), file)
    : file;

  return relative.split(path.sep).join("/");
};

const matchesInText = (file, text) => {
  const matches = [];

  for (const [index, line] of text.split("\n").entries()) {
    if (line.includes(emDash)) {
      matches.push(`${file}:${index + 1}:${line}`);
    }
  }

  return matches;
};

const checkFiles = (files) => {
  const matches = [];

  for (const file of files) {
    const normalized = normalizeFile(file);

    if (generatedNextAgentFiles.has(normalized)) {
      continue;
    }

    let contents;

    try {
      contents = readFileSync(file);
    } catch {
      continue;
    }

    if (contents.includes(0)) {
      continue;
    }

    matches.push(...matchesInText(normalized, contents.toString("utf-8")));
  }

  return matches;
};

const checkTrackedFiles = () => {
  const result = spawnSync(
    "git",
    [
      "grep",
      "-n",
      "-I",
      "-F",
      "--full-name",
      emDash,
      "--",
      ".",
      ...[...generatedNextAgentFiles].map((file) => `:(exclude)${file}`),
    ],
    { encoding: "utf-8" }
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status === 0) {
    return result.stdout.trimEnd().split("\n").filter(Boolean);
  }

  if (result.status === 1) {
    return [];
  }

  throw new Error(result.stderr.trimEnd() || "git grep failed");
};

const files = process.argv.slice(2);
const matches = files.length > 0 ? checkFiles(files) : checkTrackedFiles();

if (matches.length > 0) {
  console.error("Em dash characters are not allowed in tracked files:");
  console.error(matches.join("\n"));
  process.exit(1);
}
