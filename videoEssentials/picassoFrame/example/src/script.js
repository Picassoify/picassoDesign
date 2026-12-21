const img = document.getElementById("original");
const canvas = document.getElementById("grid");
const status = document.getElementById("status");

let loadId = 0;

async function load(url, mimeType = "image/gif") {
  const id = ++loadId;
  img.src = url;
  status.textContent = "Decoding…";

  if (!("ImageDecoder" in window)) {
    status.textContent = "ImageDecoder is not supported in this browser.";
    return;
  }

  const response = await fetch(url);
  const decoder = new window.ImageDecoder({ data: response.body, type: mimeType });

  // With a streamed source, frameCount is only final once all data has arrived.
  await decoder.tracks.ready;
  await decoder.completed;
  if (id !== loadId) {
    decoder.close();
    return;
  }

  const track = decoder.tracks.selectedTrack;
  const frameCount = track.frameCount;

  // Decode the first frame to learn the intrinsic size.
  const first = (await decoder.decode({ frameIndex: 0 })).image;
  const frameWidth = first.displayWidth;
  const frameHeight = first.displayHeight;

  // Lay frames out in a grid about twice as wide as it is tall.
  const columns = Math.ceil(Math.sqrt(2 * frameCount * frameHeight / frameWidth));
  const rows = Math.ceil(frameCount / columns);
  const gap = 2;
  const cssWidth = canvas.clientWidth;
  const cellWidth = (cssWidth - gap * (columns - 1)) / columns;
  const cellHeight = cellWidth * frameHeight / frameWidth;
  const cssHeight = rows * cellHeight + gap * (rows - 1);

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);

  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssWidth, cssHeight);
  ctx.font = `${Math.max(9, Math.min(13, cellWidth / 6))}px -apple-system, system-ui, sans-serif`;
  ctx.textBaseline = "top";

  let totalDuration = 0;
  for (let index = 0; index < frameCount; ++index) {
    const frame = index === 0 ? first : (await decoder.decode({ frameIndex: index })).image;
    if (id !== loadId) {
      frame.close();
      decoder.close();
      return;
    }

    const x = (index % columns) * (cellWidth + gap);
    const y = Math.floor(index / columns) * (cellHeight + gap);
    ctx.drawImage(frame, x, y, cellWidth, cellHeight);

    // Frame number label.
    const label = String(index + 1);
    const metrics = ctx.measureText(label);
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(x, y, metrics.width + 6, parseInt(ctx.font) + 4);
    ctx.fillStyle = "white";
    ctx.fillText(label, x + 3, y + 2);

    totalDuration += (frame.duration ?? 0) / 1000; // µs → ms
    frame.close();
  }

  decoder.close();
  status.textContent =
    `${frameCount} frames · ${frameWidth}×${frameHeight} · ` +
    `${columns}×${rows} grid · ${(totalDuration / 1000).toFixed(2)}s total · ` +
    `repetitionCount: ${track.repetitionCount}`;
}

load("./Muybridge_race_horse_animated.gif").catch(e => status.textContent = "Error: " + e);
