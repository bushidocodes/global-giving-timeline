import { describe, expect, it } from "vitest";
import dependabotSource from "../.github/dependabot.yml?raw";

/** Each `updates` list item, including its nested keys. */
function updateEntries(source: string): string[] {
  const lines = source.split(/\r?\n/);
  const start = lines.indexOf("updates:");
  const entries: string[] = [];
  let current: string[] | null = null;

  for (const line of lines.slice(start + 1)) {
    if (/^ {2}- /.test(line)) {
      if (current) {
        entries.push(current.join("\n"));
      }
      current = [line];
    } else if (current) {
      current.push(line);
    }
  }

  if (current) {
    entries.push(current.join("\n"));
  }

  return entries;
}

describe("Dependabot config", () => {
  it("waits 3 days after a release before opening an update PR", () => {
    const updates = updateEntries(dependabotSource);

    expect(updates.length).toBeGreaterThan(0);
    for (const update of updates) {
      expect(update).toMatch(/^ {4}cooldown:\n {6}default-days:\s*3\s*$/m);
    }
  });
});
