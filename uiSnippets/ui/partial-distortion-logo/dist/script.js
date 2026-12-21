(() => {
  const vertexShaderSource = `
    precision highp float;
    uniform vec2 u_resolution;
    uniform float u_pointSize;
    attribute vec2 a_position;
    attribute vec4 a_color;
    varying vec4 v_color;

    void main() {
      vec2 zeroToOne = a_position / u_resolution;
      vec2 clipSpace = zeroToOne * 2.0 - 1.0;
      v_color = a_color;
      gl_Position = vec4(clipSpace * vec2(1.0, -1.0), 0.0, 1.0);
      gl_PointSize = u_pointSize;
    }
  `;

  const fragmentShaderSource = `
    precision highp float;
    varying vec4 v_color;

    void main() {
      if (v_color.a < 0.01) discard;
      vec2 coord = gl_PointCoord - vec2(0.5);
      float dist = length(coord);
      float alpha = 1.0 - smoothstep(0.05, 0.5, dist);
      gl_FragColor = vec4(v_color.rgb, v_color.a * alpha);
    }
  `;

  const config = {
    logoPath:
      "https://api.iconify.design/simple-icons/prisma.svg?color=%23ffffff&width=1250&height=1250",
    logoSize: 1250,
    logoColor: "#525252",
    canvasBg: "#141414",
    distortionRadius: 240, // CSS pixels
    radialForce: 2.8,
    dragForce: 0.22,
    maxDisplacement: 110, // CSS pixels
    returnForce: 0.032,
    damping: 0.78,
  };

  let canvas, gl, program;
  let particleCount = 0;
  let positionArray, originArray, velocityArray, colorArray;
  let positionBuffer, colorBuffer;
  let resolutionLoc, pointSizeLoc, positionLoc, colorLoc;

  let dpr = 1;
  let pointSize = 3.0;
  let targetLogoSize = 600;
  let lastCenterX = 0;
  let lastCenterY = 0;
  let rafId = null;
  let mouseIdleTimer = null;

  const pointer = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    vx: 0,
    vy: 0,
    active: false,
    strength: 0,
    initialized: false,
  };

  function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16) / 255,
          g: parseInt(result[2], 16) / 255,
          b: parseInt(result[3], 16) / 255,
        }
      : { r: 1, g: 1, b: 1 };
  }

  const bgColor = hexToRgb(config.canvasBg);
  const logoTint = hexToRgb(config.logoColor);

  function isMobileDevice() {
    return (
      /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      window.matchMedia("(pointer: coarse)").matches
    );
  }

  function setupCanvas() {
    canvas = document.getElementById("canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "canvas";
      document.body.appendChild(canvas);
      document.documentElement.style.margin = "0";
      document.documentElement.style.padding = "0";
      document.body.style.margin = "0";
      document.body.style.padding = "0";
      document.body.style.overflow = "hidden";
    }

    canvas.style.display = "block";
    canvas.style.touchAction = "none";
    canvas.style.userSelect = "none";
    canvas.style.webkitUserSelect = "none";

    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }

  function setupWebGL() {
    gl = canvas.getContext("webgl", {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: true,
      powerPreference: "high-performance",
      premultipliedAlpha: false,
    });

    if (!gl) return false;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  function setupShaders() {
    const vs = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    resolutionLoc = gl.getUniformLocation(program, "u_resolution");
    pointSizeLoc = gl.getUniformLocation(program, "u_pointSize");
    positionLoc = gl.getAttribLocation(program, "a_position");
    colorLoc = gl.getAttribLocation(program, "a_color");
  }

  function loadLogo() {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const mobile = isMobileDevice();
      const minDim = Math.min(canvas.width, canvas.height);
      targetLogoSize = Math.round(
        Math.min(config.logoSize * dpr * 0.75, minDim * 0.84)
      );

      // Keep high ~1:1 native pixel density for crisp, anti-aliased edges
      const maxGrid = mobile ? 560 : 1100;
      const gridSize = Math.max(160, Math.min(targetLogoSize, maxGrid));
      const spacing = targetLogoSize / gridSize;
      pointSize = Math.max(2.6, spacing * 2.5);

      const tempCanvas = document.createElement("canvas");
      const ctx = tempCanvas.getContext("2d");
      tempCanvas.width = gridSize;
      tempCanvas.height = gridSize;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const scale = 0.9;
      const size = gridSize * scale;
      const offset = (gridSize - size) / 2;
      ctx.drawImage(image, offset, offset, size, size);

      const imageData = ctx.getImageData(0, 0, gridSize, gridSize);
      createParticles(imageData.data, gridSize, spacing, mobile);
    };
    image.src = config.logoPath;
  }

  function createParticles(pixels, gridSize, spacing, mobile) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    lastCenterX = centerX;
    lastCenterY = centerY;

    // Count visible pixels first so very dense images stay within mobile budget
    let visibleCount = 0;
    for (let k = 3; k < pixels.length; k += 4) {
      if (pixels[k] > 8) visibleCount++;
    }

    const maxParticles = mobile ? 105000 : 240000;
    const stride =
      visibleCount > maxParticles
        ? Math.ceil(Math.sqrt(visibleCount / maxParticles))
        : 1;

    if (stride > 1) {
      pointSize = Math.max(pointSize, spacing * stride * 2.2);
    }

    const positions = [];
    const colors = [];
    const halfGrid = gridSize / 2;

    for (let i = 0; i < gridSize; i += stride) {
      for (let j = 0; j < gridSize; j += stride) {
        const pixelIndex = (i * gridSize + j) * 4;
        const alpha = pixels[pixelIndex + 3];

        if (alpha > 8) {
          const px = centerX + (j - halfGrid) * spacing;
          const py = centerY + (i - halfGrid) * spacing;

          positions.push(px, py);
          colors.push(
            (pixels[pixelIndex] / 255) * logoTint.r,
            (pixels[pixelIndex + 1] / 255) * logoTint.g,
            (pixels[pixelIndex + 2] / 255) * logoTint.b,
            alpha / 255
          );
        }
      }
    }

    particleCount = positions.length / 2;
    positionArray = new Float32Array(positions);
    originArray = new Float32Array(positions);
    velocityArray = new Float32Array(positions.length);
    colorArray = new Float32Array(colors);

    createBuffers();
    render();
  }

  function createBuffers() {
    positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positionArray, gl.DYNAMIC_DRAW);

    colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, colorArray, gl.STATIC_DRAW);
  }

  function startLoop() {
    if (rafId === null && particleCount > 0) {
      rafId = requestAnimationFrame(animate);
    }
  }

  function animate() {
    const stillMoving = updatePhysics();
    render();

    if (stillMoving) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  }

  function updatePhysics() {
    if (particleCount === 0) return false;

    // Smoothly interpolate pointer position and activation strength
    const prevX = pointer.x;
    const prevY = pointer.y;
    pointer.x += (pointer.targetX - pointer.x) * 0.38;
    pointer.y += (pointer.targetY - pointer.y) * 0.38;
    pointer.vx = pointer.x - prevX;
    pointer.vy = pointer.y - prevY;

    const targetStrength = pointer.active ? 1.0 : 0.0;
    pointer.strength +=
      (targetStrength - pointer.strength) * (pointer.active ? 0.35 : 0.18);

    const hasForce = pointer.strength > 0.005;
    const radius = config.distortionRadius * dpr;
    const radiusSquared = radius * radius;
    const maxDisp = config.maxDisplacement * dpr;
    const maxDispSq = maxDisp * maxDisp;
    const radialStrength = config.radialForce * dpr * pointer.strength;
    const dragX = pointer.vx * config.dragForce * pointer.strength;
    const dragY = pointer.vy * config.dragForce * pointer.strength;
    const damping = config.damping;
    const returnForce = config.returnForce;

    let anyMoving = pointer.active || hasForce;

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 2;
      const currentX = positionArray[idx];
      const currentY = positionArray[idx + 1];
      const originX = originArray[idx];
      const originY = originArray[idx + 1];

      let vx = velocityArray[idx];
      let vy = velocityArray[idx + 1];

      const dxToOrigin = originX - currentX;
      const dyToOrigin = originY - currentY;

      // Fast bounding-box check before squared distance
      let appliedForce = false;
      if (hasForce) {
        const deltaX = currentX - pointer.x;
        const deltaY = currentY - pointer.y;

        if (
          deltaX > -radius &&
          deltaX < radius &&
          deltaY > -radius &&
          deltaY < radius
        ) {
          const distSq = deltaX * deltaX + deltaY * deltaY;
          if (distSq < radiusSquared) {
            const dist = Math.sqrt(distSq);
            const t = 1.0 - dist / radius;
            const falloff = t * t * (3.0 - 2.0 * t); // smoothstep

            if (dist > 0.001) {
              const invDist = 1.0 / dist;
              vx += deltaX * invDist * radialStrength * falloff;
              vy += deltaY * invDist * radialStrength * falloff;
            }

            vx += dragX * falloff;
            vy += dragY * falloff;
            appliedForce = true;
          }
        }
      }

      // Skip particles that are already settled at rest outside the brush
      if (
        !appliedForce &&
        dxToOrigin * dxToOrigin + dyToOrigin * dyToOrigin < 0.0025 &&
        vx * vx + vy * vy < 0.0004
      ) {
        if (currentX !== originX || currentY !== originY) {
          positionArray[idx] = originX;
          positionArray[idx + 1] = originY;
          velocityArray[idx] = 0;
          velocityArray[idx + 1] = 0;
        }
        continue;
      }

      vx = (vx + dxToOrigin * returnForce) * damping;
      vy = (vy + dyToOrigin * returnForce) * damping;

      const targetX = currentX + vx;
      const targetY = currentY + vy;

      const offsetX = targetX - originX;
      const offsetY = targetY - originY;
      const offsetSq = offsetX * offsetX + offsetY * offsetY;

      if (offsetSq > maxDispSq) {
        const distFromOrigin = Math.sqrt(offsetSq);
        const excess = distFromOrigin - maxDisp;
        const scale = maxDisp / distFromOrigin;
        const dampedScale = scale + (1.0 - scale) * Math.exp(-excess * 0.025);

        positionArray[idx] = originX + offsetX * dampedScale;
        positionArray[idx + 1] = originY + offsetY * dampedScale;
        vx *= 0.78;
        vy *= 0.78;
      } else {
        positionArray[idx] = targetX;
        positionArray[idx + 1] = targetY;
      }

      velocityArray[idx] = vx;
      velocityArray[idx + 1] = vy;
      anyMoving = true;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, positionArray);

    return anyMoving;
  }

  function render() {
    if (!gl || gl.isContextLost()) return;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(bgColor.r, bgColor.g, bgColor.b, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (particleCount === 0) return;

    gl.useProgram(program);
    gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
    gl.uniform1f(pointSizeLoc, pointSize);

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.enableVertexAttribArray(colorLoc);
    gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, 0, 0);

    gl.drawArrays(gl.POINTS, 0, particleCount);
  }

  function setPointerTarget(clientX, clientY, snap) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;

    pointer.targetX = x;
    pointer.targetY = y;

    if (snap || !pointer.initialized) {
      pointer.x = x;
      pointer.y = y;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.initialized = true;
    }
  }

  function setupEvents() {
    // Desktop mouse hover
    canvas.addEventListener("mousemove", (event) => {
      setPointerTarget(event.clientX, event.clientY, false);
      pointer.active = true;
      startLoop();

      clearTimeout(mouseIdleTimer);
      mouseIdleTimer = setTimeout(() => {
        pointer.active = false;
      }, 120);
    });

    canvas.addEventListener("mouseleave", () => {
      clearTimeout(mouseIdleTimer);
      pointer.active = false;
      pointer.initialized = false;
    });

    // Mobile touch drag
    canvas.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length > 0) {
          event.preventDefault();
          const touch = event.touches[0];
          setPointerTarget(touch.clientX, touch.clientY, true);
          pointer.active = true;
          startLoop();
        }
      },
      { passive: false }
    );

    canvas.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches.length > 0) {
          event.preventDefault();
          const touch = event.touches[0];
          setPointerTarget(touch.clientX, touch.clientY, false);
          pointer.active = true;
          startLoop();
        }
      },
      { passive: false }
    );

    const endTouch = () => {
      pointer.active = false;
      pointer.initialized = false;
    };
    canvas.addEventListener("touchend", endTouch, { passive: true });
    canvas.addEventListener("touchcancel", endTouch, { passive: true });

    window.addEventListener("resize", () => {
      setupCanvas();

      if (particleCount > 0) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const dx = centerX - lastCenterX;
        const dy = centerY - lastCenterY;
        lastCenterX = centerX;
        lastCenterY = centerY;

        for (let i = 0; i < particleCount; i++) {
          const idx = i * 2;
          originArray[idx] += dx;
          originArray[idx + 1] += dy;
          positionArray[idx] += dx;
          positionArray[idx + 1] += dy;
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, positionArray);
        render();
      }
    });

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    canvas.addEventListener("webglcontextrestored", () => {
      if (setupWebGL()) {
        setupShaders();
        if (particleCount > 0) {
          createBuffers();
          render();
        }
      }
    });
  }

  function init() {
    setupCanvas();
    if (!setupWebGL()) return;
    setupShaders();
    loadLogo();
    setupEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
