import fs from "fs";
import path from "path";

function fixImports(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      fixImports(fullPath);
    } else if (entry.name.endsWith(".ts")) {
      let content = fs.readFileSync(fullPath, "utf8");

      // Solo corrige imports del backend
      if (dir.includes("/server/")) {
        const newContent = content.replace(/from\s+['"]@\/services(\/[^'"]*)?['"]/g, "from '@/server/services$1'");
        if (newContent !== content) {
          fs.writeFileSync(fullPath, newContent, "utf8");
          console.log(`✅ Fixed import in ${fullPath}`);
        }
      }
    }
  }
}

fixImports("./src/server");
console.log("✨ All server imports fixed!");
