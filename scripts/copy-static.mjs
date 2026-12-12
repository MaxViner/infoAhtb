import { access, cp, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

async function exists(target) {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

if (await exists(standalone)) {
  await mkdir(path.join(standalone, ".next"), { recursive: true });
  if (await exists(path.join(root, ".next", "static"))) {
    await cp(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"), {
      recursive: true
    });
  }
  if (await exists(path.join(root, "public"))) {
    await cp(path.join(root, "public"), path.join(standalone, "public"), { recursive: true });
  }
  console.log("standalone: static assets copied");
}
