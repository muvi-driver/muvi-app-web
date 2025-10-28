const fs = require("fs");
const path = require("path");

function processFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");

  // Reemplazos de rutas relativas a alias @/
  let newContent = content
    // --- Generales (simplifica rutas largas) ---
    .replace(/from\s+['"](\.\.\/)+types['"]/g, "from '@/types'")
    .replace(/from\s+['"](\.\.\/)+services\/([^'"]+)['"]/g, "from '@/services/$2'")
    .replace(/from\s+['"](\.\.\/)+store\/([^'"]+)['"]/g, "from '@/store/$2'")
    .replace(/from\s+['"](\.\.\/)+lib\/([^'"]+)['"]/g, "from '@/lib/$2'")
    .replace(/from\s+['"](\.\.\/)+components\/([^'"]+)['"]/g, "from '@/components/$2'")
    .replace(/from\s+['"](\.\.\/)+screens\/([^'"]+)['"]/g, "from '@/screens/$2'")
    .replace(/from\s+['"](\.\.\/)+shared\/([^'"]+)['"]/g, "from '@/shared/$2'")
    .replace(/from\s+['"](\.\.\/)+server\/([^'"]+)['"]/g, "from '@/server/$2'")

    // --- Corrige imports incompletos (faltaba index.ts) ---
    .replace(/from\s+['"]@\/services\/?['"]/g, "from '@/services/index'")
    .replace(/from\s+['"]@\/store\/?['"]/g, "from '@/store/index'")
    .replace(/from\s+['"]@\/lib\/?['"]/g, "from '@/lib/index'")
    .replace(/from\s+['"]@\/components\/?['"]/g, "from '@/components/index'")

    // --- Corrige imports fuera de src (caso App.tsx) ---
    .replace(/from\s+['"]\.\/src\/([^'"]+)['"]/g, "from '@/$1'")
    .replace(/from\s+['"]\.\/types['"]/g, "from '@/types'");

  // Guardar solo si hay cambios
  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, "utf8");
    console.log(`✅ Updated imports in ${filePath}`);
  }
}

function processDirectory(directory) {
  const files = fs.readdirSync(directory, { withFileTypes: true });
  for (const file of files) {
    const fullPath = path.join(directory, file.name);

    // Ignorar carpetas innecesarias
    if (
      file.isDirectory() &&
      !["node_modules", ".git", "dist", ".vite"].includes(file.name)
    ) {
      processDirectory(fullPath);
    } else if (file.name.endsWith(".ts") || file.name.endsWith(".tsx")) {
      processFile(fullPath);
    }
  }
}

console.log("🔍 Scanning and fixing imports...");
processDirectory(path.join(__dirname, "src"));
console.log("✨ All imports reviewed and fixed!");
