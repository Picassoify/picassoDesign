import fs from "node:fs";
import path from "node:path";
import {pathToFileURL} from "node:url";

// Resolve the optional layer only for legacy spec commands and release staging.
export function tasteSkill(root) {
  const workspace=path.dirname(root);
  const bases=process.env.PICASSO_TASTE ? [path.resolve(process.env.PICASSO_TASTE)] :
    ["picassoTaste","projectPicasso",".cursor",".agents"].map(dir=>path.join(workspace,dir));
  for (const base of bases) {
    for (const dir of [path.join(base,"skills","picasso-taste"),path.join(base,"picasso-taste"),base]) {
      if (fs.existsSync(path.join(dir,"scripts","specs.mjs")) && fs.existsSync(path.join(dir,"specs","exports.json"))) return dir;
    }
  }
  throw new Error("Specs moved to Taste. Run node projectPicasso spec <platform> or set PICASSO_TASTE to the Taste repo or installed skill.");
}

export function taste(root) {
  return import(pathToFileURL(path.join(tasteSkill(root),"scripts","specs.mjs")).href);
}
