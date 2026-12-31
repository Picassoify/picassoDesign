// A fixed comparison rule from the Picasso study board, independent of file bytes.
export const visionRule = "Picasso 32px patches x 1.2";
export const imagePath = file => /\.(?:png|jpe?g|webp|gif|svg|ico|psd)$/i.test(file);

export function visionTokens(width, height) {
  if (![width,height].every(n => Number.isSafeInteger(n) && n > 0)) throw new Error("Invalid image dimensions");
  return Math.ceil(Math.ceil(width/32) * Math.ceil(height/32) * 6 / 5);
}

export function validMeasurement(asset) {
  if (imagePath(asset.open || asset.path)) {
    const {width,height,hash,visionTokens:cost} = asset;
    if (!hash || ![width,height].every(n => Number.isSafeInteger(n) && n > 0) ||
        cost !== visionTokens(width,height)) return false;
  }
  if (asset.notes || asset.license || asset.kind === "ui" || asset.kind === "svg" ||
      /\.(md|html)$/i.test(asset.open || asset.path)) {
    const read = asset.read;
    return Boolean(read?.path && read.hash && Number.isSafeInteger(read.tokens) && read.tokens > 0 &&
      (!asset.notes || read.path === asset.notes));
  }
  return true;
}

// The existing open link stays usable. A video reference points to the notes first.
export function price(row, asset, locate) {
  const image = asset.visionTokens ? {width:asset.width, height:asset.height, tokens:asset.visionTokens,
    rule:visionRule, hash:asset.hash} : null;
  if (asset.read) {
    const {path,tokens,hash,lines} = asset.read;
    row.next = locate(path);
    if (lines) row.lines = lines;
    row.bill = {tokens,rule:"o200k_base",hash};
    if (image) row.sheetBill = image;
  } else {
    row.bill = image || {tokens:null,rule:"unpriced media"};
  }
  return row;
}

const checks = {
  inspiration:"Check hierarchy at phone and desktop widths.",
  ui:"Test keyboard, touch and reduced motion.",
  svg:"Check motion, still state and reduced motion.",
  font:"Check the license and the rendered weight.",
  icon:"Check the action at its displayed size.",
  texture:"Compare legibility with and without the surface.",
  knowledge:"Reproduce the failure and retest the fix.",
  video:"Read notes, then the sheet. Inspect a frame only for a cut, type beat or match edge.",
  sfx:"Audition the cue on the action.",
  lut:"Compare before and after on a target frame.",
};

export function searchReport(query, kind, terms, matches, results) {
  const pick = results.find(row => row.verdict !== "REJECT");
  const receipt = pick ? {owner:"design", id:pick.id, verdict:pick.verdict, next:pick.next || pick.open, bill:pick.bill,
    steal:pick.use, leave:pick.avoid, test:checks[pick.kind] || "Verify source rights and fit on the timeline."} : null;
  return {query,kind,terms,count:results.length,matches,results,receipt};
}
