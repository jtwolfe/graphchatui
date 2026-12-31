import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8"));
const notices = [];
for (const [dir, pkg] of Object.entries(packages)) {
  if (!dir || pkg.dev) continue;
  const license = readdirSync(dir).find((name) =>
    /^license(\.md|\.txt)?$/i.test(name),
  );
  if (!license) throw Error("Missing license for " + dir);
  notices.push(
    dir.slice("node_modules/".length) +
      " " +
      pkg.version +
      "\n" +
      readFileSync(dir + "/" + license, "utf8"),
  );
}
writeFileSync("dist/THIRD-PARTY.txt", notices.join("\n\n"));
