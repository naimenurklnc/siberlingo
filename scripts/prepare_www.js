const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const www = path.join(root, "www");

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

const filesToCopy = ["index.html", "styles.css", "app.js", "manifest.json", "sw.js"];
for (const f of filesToCopy) {
  const src = path.join(root, f);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(www, f));
  }
}

function copyDir(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, dstPath);
    else fs.copyFileSync(srcPath, dstPath);
  }
}

// Copy only runtime JS data files (skip raw JSON source folders to keep APK tiny)
const dataDst = path.join(www, "data");
fs.mkdirSync(dataDst, { recursive: true });
for (const f of ["terms.js", "scenarios.js", "stage_data.js", "career_sim.js"]) {
  const src = path.join(root, "data", f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dataDst, f));
}

copyDir(path.join(root, "assets"), path.join(www, "assets"));
console.log("Prepared www/ for Capacitor Android APK build.");
