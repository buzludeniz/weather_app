import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ConfigContext } from "expo/config";
import createConfig from "../app.config";

/**
 * app.config.ts used to name an icon, a splash and an adaptive icon that were not in
 * the repository. Typecheck and the other tests passed all the same, because only a
 * native build opens those files.
 */
const mobileRoot = join(__dirname, "..");

function imagePaths(value: unknown): string[] {
  if (typeof value === "string") {
    return /\.(png|jpe?g|webp|svg)$/i.test(value) ? [value] : [];
  }
  return value != null && typeof value === "object" ? Object.values(value).flatMap(imagePaths) : [];
}

describe("app.config.ts", () => {
  it("names only images that exist", () => {
    const paths = imagePaths(createConfig({ config: {} } as ConfigContext));

    // A search that finds nothing would pass without checking anything.
    expect(paths).not.toEqual([]);
    expect(paths.filter((path) => !existsSync(join(mobileRoot, path)))).toEqual([]);
  });
});
