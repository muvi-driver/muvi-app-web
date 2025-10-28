/**
 * 🔧 MUVI - FIX DE IMPORTACIONES Y ESTRUCTURA
 * Corrige rutas absolutas, crea index.ts faltantes y asegura compatibilidad con alias "@/..."
 */

const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "src");

// ===========================================================
// 🧱 PASO 1: CREAR INDEX.TS FALTANTES
// ===========================================================
const indexFiles = {
  [path.join(SRC, "store/index.ts")]: `export * from "./userStore";
export * from "./locationStore";
export * from "./notificationStore";
`,

  [path.join(SRC, "services/index.ts")]: `export * from "./api";
export * from "./pricing";
`,

  [path.join(SRC, "lib/index.ts")]: `export * from "./i18n";
export * from "./utils";
`,
};

for (const [filePath, content] of Object.entries(indexFiles)) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content);
    console.log(`✅ Creado: ${filePath}`);
  } else {
    console.log(`ℹ️ Ya existía: ${filePath}`);
  }
}

// ===========================================================
// 🧹 PASO 2: CORREGIR IMPORTACIONES
// ===========================================================

function fixImports(filePath) {
  let content = fs.readFileSync(filePath, "utf8");

  let newContent = content
    // --- TIPOS ---
    .replace(/from\s+['"]\.\/types['"]/g, "from '@/types'")
    .replace(/from\s+['"]\.\.\/\.\.\/types['"]/g, "from '@/types'")
    .replace(/from\s+['"]\.\.\/\.\.\/\.\.\/types['"]/g, "from '@/types'")

    // --- LIBRERÍAS INTERNAS ---
    .replace(/from\s+['"](\.\.\/)+lib\/([^'"]+)['"]/g, "from '@/lib/$2'")
    .replace(/from\s+['"](\.\.\/)+services\/([^'"]+)['"]/g, "from '@/services/$2'")
    .replace(/from\s+['"](\.\.\/)+store\/([^'"]+)['"]/g, "from '@/store/$2'")
    .replace(/from\s+['"](\.\.\/)+components\/([^'"]+)['"]/g, "from '@/components/$2'")
    .replace(/from\s+['"](\.\.\/)+screens\/([^'"]+)['"]/g, "from '@/screens/$2'")
    .replace(/from\s+['"](\.\.\/)+shared\/([^'"]+)['"]/g, "from '@/screens/shared/$2'")
    .replace(/from\s+['"](\.\.\/)+server\/([^'"]+)['"]/g, "from '@/server/$2'")

    // --- CORRIGE IMPORTS DE INDEX ---
    .replace(/from\s+['"]@\/store['"]/g, "from '@/store/index'")
    .replace(/from\s+['"]@\/services['"]/g, "from '@/services/index'")
    .replace(/from\s+['"]@\/lib['"]/g, "from '@/lib/index'")
    .replace(/from\s+['"]@\/components['"]/g, "from '@/components/index'")
    .replace(/from\s+['"]@\/shared['"]/g, "from '@/screens/shared'")
    .replace(/from\s+['"]\.\/src\/([^'"]+)['"]/g, "from '@/$1'")

    // --- CORRIGE CASOS ESPECIALES ---
    .replace(/from\s+['"]@\/shared\/SupportScreen['"]/g, "from '@/screens/shared/SupportScreen'")
    .replace(/from\s+['"]\.\/src\/screens\/([^'"]+)['"]/g, "from '@/screens/$1'");

  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, "utf8");
    console.log(`✅ Importaciones corregidas en: ${filePath}`);
  }
}

function walk(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const file of files) {
    const fullPath = path.join(dir, file.name);
    if (
      file.isDirectory() &&
      !["node_modules", ".git", "dist", ".vite"].includes(file.name)
    ) {
      walk(fullPath);
    } else if (file.name.endsWith(".ts") || file.name.endsWith(".tsx")) {
      fixImports(fullPath);
    }
  }
}

console.log("\n🔍 Escaneando y corrigiendo imports en /src ...\n");
walk(SRC);
console.log("\n✅ FIX COMPLETO FINALIZADO — importaciones limpias.\n");

// ===========================================================
// 🧹 PASO 3: SUGERENCIA FINAL
// ===========================================================
console.log("🧠 Consejo: ejecuta los siguientes comandos para limpiar cache:");
console.log("rm -rf node_modules .vite dist && npm install && npm run dev\n");
