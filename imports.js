// fix-imports.js
import fs from "fs";
import path from "path";

const projectRoot = "./src";

// 🔧 Mapeo de componentes a sus rutas reales
const replacements = {
  BottomNav: "@/components/shared/BottomNav",
  TripCard: "@/components/shared/TripCard",
  PriceDetailCard: "@/components/shared/PriceDetailCard",
  RatingModal: "@/components/shared/RatingModal",
  Rating: "@/components/shared/Rating",
  MapDisplay: "@/components/shared/map/MapDisplay",
  PlanProposalCard: "@/components/driver/PlanProposalCard",
  ReplicateTripModal: "@/components/passenger/ReplicateTripModal",
  TripEditorModal: "@/components/passenger/TripEditorModal",
  WeeklyCalendarEditor: "@/components/passenger/WeeklyCalendarEditor",
};

// 🧩 Reemplaza importaciones incorrectas en archivos .tsx y .ts
function fixImportsInFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  let modified = false;

  const regex = /import\s+(\w+)\s+from\s+["']@\/components\/index["'];?/g;
  let match;

  while ((match = regex.exec(content)) !== null) {
    const componentName = match[1];
    const newImport = replacements[componentName];
    if (newImport) {
      content = content.replace(
        match[0],
        `import ${componentName} from "${newImport}";`
      );
      modified = true;
      console.log(`✅ Fixed: ${componentName} → ${newImport} (${filePath})`);
    } else {
      console.warn(`⚠️ Unknown component: ${componentName} (${filePath})`);
    }
  }

  if (modified) fs.writeFileSync(filePath, content, "utf8");
}

// 🔍 Escanea recursivamente el proyecto
function scanDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDirectory(fullPath);
    } else if (file.endsWith(".tsx") || file.endsWith(".ts")) {
      fixImportsInFile(fullPath);
    }
  }
}

console.log("🚀 Starting import fix...");
scanDirectory(projectRoot);
console.log("✨ Import fix completed!");
