// Configuration Constants
const ASCII_CHARS = " .:,-+*=%@##XX@@##**";
const FONT_SIZE = 14;
const ASPECT_WIDTH = 4;
const ASPECT_HEIGHT = 5;
const ASCII_COLUMNS = 25;
const IMAGE_STAGGER_MS = 100;
const CELL_APPEAR_MS = 2;
const SCRAMBLE_COUNT = 10;
const SCRAMBLE_SPEED_MS = 50;
const REVEAL_DELAY_MS = 0;

// Determine light vs dark characters
const denseCharIndex = ASCII_CHARS.lastIndexOf(".");
const denseChars = ASCII_CHARS.slice(denseCharIndex + 1).split("");
const denseCharsLen = denseChars.length; // Cached for faster random lookups

// Setup exact character measurements
const measureCtx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
measureCtx.font = `${FONT_SIZE}px monospace`;
const charWidth = Math.ceil(measureCtx.measureText("M").width);
const charHeight = FONT_SIZE;
const ASCII_ROWS = Math.round(
  ASCII_COLUMNS * (ASPECT_HEIGHT / ASPECT_WIDTH) * (charWidth / charHeight)
);
const TOTAL_CELLS = ASCII_COLUMNS * ASCII_ROWS;

// Global shared offscreen canvas for sampling (saves memory)
const samplingCanvas = document.createElement("canvas");
samplingCanvas.width = ASCII_COLUMNS;
samplingCanvas.height = ASCII_ROWS;
const samplingCtx = samplingCanvas.getContext("2d", { willReadFrequently: true });

document.querySelectorAll(".img .ascii-reveal").forEach((img, index) => {
  const canvas = document.createElement("canvas");
  const staggerDelay = index * IMAGE_STAGGER_MS;
  const onLoaded = () => startEffect(img, canvas, staggerDelay);

  img.closest(".img").appendChild(canvas);
  img.complete && img.naturalWidth ? onLoaded() : img.addEventListener('load', onLoaded);
});

function startEffect(img, canvas, staggerDelay) {
  const asciiData = imageToAsciiData(img);
  prepareCanvas(canvas);
  animateCells(canvas, asciiData, staggerDelay);
}

function imageToAsciiData(img) {
  const imageAspect = img.naturalWidth / img.naturalHeight;
  const itemAspect = ASPECT_WIDTH / ASPECT_HEIGHT;

  let cropX = 0, cropY = 0;
  let cropW = img.naturalWidth, cropH = img.naturalHeight;

  if (imageAspect > itemAspect) {
    cropW = img.naturalHeight * itemAspect;
    cropX = (img.naturalWidth - cropW) / 2;
  } else {
    cropH = img.naturalWidth / itemAspect;
    cropY = (img.naturalHeight - cropH) / 2;
  }

  // Draw to shared sampling canvas
  samplingCtx.clearRect(0, 0, ASCII_COLUMNS, ASCII_ROWS);
  samplingCtx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, ASCII_COLUMNS, ASCII_ROWS);
  
  const data = samplingCtx.getImageData(0, 0, ASCII_COLUMNS, ASCII_ROWS).data;
  
  // Use 1D arrays for better memory locality and speed
  const asciiGrid = new Array(TOTAL_CELLS);
  const isDarkGrid = new Uint8Array(TOTAL_CELLS); // Fast typed array

  for (let i = 0; i < TOTAL_CELLS; i++) {
    const p = i * 4;
    // Calculate Luminance
    const brightness = (data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114) / 255;
    const charIndex = Math.min(
      ASCII_CHARS.length - 1,
      Math.floor((1 - brightness) * ASCII_CHARS.length)
    );

    asciiGrid[i] = ASCII_CHARS[charIndex];
    isDarkGrid[i] = charIndex > denseCharIndex ? 1 : 0;
  }
  
  return { asciiGrid, isDarkGrid };
}

function prepareCanvas(canvas) {
  const dpr = window.devicePixelRatio || 2;
  canvas.width = ASCII_COLUMNS * charWidth * dpr;
  canvas.height = ASCII_ROWS * charHeight * dpr;

  // { alpha: false } forces an opaque background, heavily optimizing browser rendering
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Draw based on a 1D index rather than a 2D grid
function drawCharacter(ctx, char, index) {
  const col = index % ASCII_COLUMNS;
  const row = Math.floor(index / ASCII_COLUMNS);
  const x = col * charWidth;
  const y = row * charHeight;

  ctx.fillStyle = "#111";
  ctx.fillRect(x, y, charWidth, charHeight);
  ctx.fillStyle = "#8c8c8c";
  ctx.fillText(char, x, y);
}

// Fisher-Yates array shuffle
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function animateCells(canvas, { asciiGrid, isDarkGrid }, staggerDelay) {
  const ctx = canvas.getContext("2d");
  ctx.font = `${charHeight}px monospace`;
  ctx.textBaseline = "top";

  // Use fast Int8Array instead of standard Array with mixed types (null/numbers)
  // -1 = inactive, 0 = settled, >0 = scrambling
  const scrambleState = new Int8Array(TOTAL_CELLS).fill(-1); 
  const cellOrder = shuffleArray(Array.from({ length: TOTAL_CELLS }, (_, i) => i));

  let settledCount = 0;
  let activeScrambleCount = 0;
  let cellsActivated = 0;

  let startTime = null;
  let lastScrambleTime = 0;

  // Unified render loop using requestAnimationFrame instead of setInterval/setTimeout
  function frame(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime - staggerDelay;

    // 1. Activate new cells over time
    if (elapsed >= 0) {
      const targetActivated = Math.min(TOTAL_CELLS, Math.floor(elapsed / CELL_APPEAR_MS) + 1);
      
      while (cellsActivated < targetActivated) {
        const cellIndex = cellOrder[cellsActivated];
        
        if (isDarkGrid[cellIndex]) {
          scrambleState[cellIndex] = SCRAMBLE_COUNT;
          activeScrambleCount++;
          drawCharacter(ctx, denseChars[Math.floor(Math.random() * denseCharsLen)], cellIndex);
        } else {
          scrambleState[cellIndex] = 0;
          settledCount++;
          drawCharacter(ctx, asciiGrid[cellIndex], cellIndex);
        }
        cellsActivated++;
      }
    }

    // 2. Throttle scrambling updates to your desired SCRAMBLE_SPEED_MS
    if (activeScrambleCount > 0 && timestamp - lastScrambleTime >= SCRAMBLE_SPEED_MS) {
      lastScrambleTime = timestamp;
      activeScrambleCount = 0; // Recount active scramblers

      for (let i = 0; i < TOTAL_CELLS; i++) {
        let state = scrambleState[i];
        if (state > 0) {
          state--;
          scrambleState[i] = state;
          
          if (state === 0) {
            drawCharacter(ctx, asciiGrid[i], i);
            settledCount++;
          } else {
            drawCharacter(ctx, denseChars[Math.floor(Math.random() * denseCharsLen)], i);
            activeScrambleCount++;
          }
        }
      }
    }

    // 3. Keep looping until all cells are settled
    if (settledCount < TOTAL_CELLS) {
      requestAnimationFrame(frame);
    } else {
      setTimeout(() => canvas.closest(".img").classList.add("revealed"), REVEAL_DELAY_MS);
    }
  }

  requestAnimationFrame(frame);
}