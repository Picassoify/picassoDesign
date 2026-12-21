/* ========================================================
   SHADERS (Vertex & Fragment Shader for Lens Blur + Aberration)
======================================================== */

const vertexShader = `
  varying vec2 vUv;
  varying vec2 vScreen;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vScreen = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
  }
`;

const fragmentShader = `
  #define SAMPLE_COUNT 32
  #define GOLDEN_ANGLE 2.39996323

  uniform sampler2D uTexture;
  uniform vec2 uTextureSize;
  uniform vec2 uCoverScale;
  uniform vec2 uImageSize;
  uniform float uBlurRadius;
  uniform float uBlurZone;
  uniform float uAberration;
  uniform float uClampEdges;

  varying vec2 vUv;
  varying vec2 vScreen;

  vec2 coverUv(vec2 pixel) {
    vec2 insidePixel = clamp(pixel, vec2(0.5), uImageSize - 0.5);
    return (insidePixel / uImageSize - 0.5) * uCoverScale + 0.5;
  }

  float edgeMask(vec2 pixel, float softness) {
    vec2 edgeDistance = min(pixel, uImageSize - pixel);
    vec2 mask = smoothstep(vec2(0.0), vec2(softness), edgeDistance);
    return mask.x * mask.y;
  }

  vec3 splitColor(vec2 pixel, vec2 shift, float lod) {
    return vec3(
      texture2D(uTexture, coverUv(pixel - shift), lod).r,
      texture2D(uTexture, coverUv(pixel), lod).g,
      texture2D(uTexture, coverUv(pixel + shift), lod).b
    );
  }

  vec3 blurredColor(vec2 pixel, float radius, vec2 shift) {
    float sampleSpacing = radius / sqrt(float(SAMPLE_COUNT) * 2.0);
    vec2 texelsPerPixel = uCoverScale * uTextureSize / uImageSize;
    float lod = log2(max(sampleSpacing * max(texelsPerPixel.x, texelsPerPixel.y), 1.0));

    vec3 color = vec3(0.0);
    float totalWeight = 0.0;

    for (int i = 0; i < SAMPLE_COUNT; i++) {
      float progress = (float(i) + 0.5) / float(SAMPLE_COUNT);
      float angle = float(i) * GOLDEN_ANGLE;
      vec2 samplePixel = pixel + vec2(cos(angle), sin(angle)) * sqrt(progress) * radius;
      float weight = exp(-2.0 * progress);

      color += splitColor(samplePixel, shift, lod) * weight;
      totalWeight += weight;
    }

    return color / totalWeight;
  }

  void main() {
    float padding = uBlurRadius * (1.0 - uClampEdges);
    vec2 pixel = vUv * (uImageSize + 2.0 * padding) - padding;

    float edgeDistance = min(vScreen.y, 1.0 - vScreen.y);
    float effectStrength = 1.0 - smoothstep(0.0, uBlurZone, edgeDistance);
    effectStrength = effectStrength * effectStrength;

    float blurRadius = uBlurRadius * effectStrength;
    vec2 aberrationShift = normalize(vScreen - 0.5 + 0.0001) * uAberration * effectStrength;

    vec3 sharp = splitColor(pixel, aberrationShift, 0.0);
    float sharpAlpha = edgeMask(pixel, 0.5);

    vec3 color;
    float alpha;

    if (blurRadius > 0.1) {
      vec3 blurred = blurredColor(pixel, blurRadius, aberrationShift);
      float t = smoothstep(0.0, 2.0, blurRadius);
      color = mix(sharp, blurred, t);
      alpha = mix(sharpAlpha, edgeMask(pixel, mix(blurRadius * 0.6, 0.5, uClampEdges)), t);
    } else {
      color = sharp;
      alpha = sharpAlpha;
    }

    gl_FragColor = vec4(color, alpha);

    #if defined(TONE_MAPPING)
      gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);
    #endif
  }
`;

/* ========================================================
   CONFIGURATION & SMOOTH SCROLL (Lenis + GSAP Ticker)
======================================================== */

const config = {
  blurRadius: 0.05,
  blurZone: 0.25,
  aberration: 0.05,
  clampToEdge: false,
};

// Lenis smooth scroll synced with GSAP ticker clock
const lenis = new Lenis();
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ========================================================
   THREE.JS SETUP (Transparent WebGL Overlay + Orthographic Camera)
======================================================== */

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
const geometry = new THREE.PlaneGeometry(1, 1);
const loader = new THREE.TextureLoader();

const viewport = { width: 0, height: 0 };

// Shared uniform parameters
const uniforms = {
  uBlurRadius: { value: 0 },
  uBlurZone: { value: config.blurZone },
  uAberration: { value: 0 },
  uClampEdges: { value: config.clampToEdge ? 1 : 0 },
};

/* ========================================================
   OBJECT-FIT: COVER TEXTURE SCALE COMPUTATION
======================================================== */

function updateCoverScale(plane) {
  if (!plane.aspect) return;

  const containerAspect =
    plane.container.clientWidth / plane.container.clientHeight;

  plane.mesh.material.uniforms.uCoverScale.value.set(
    Math.min(containerAspect / plane.aspect, 1),
    Math.min(plane.aspect / containerAspect, 1)
  );
}

/* ========================================================
   PLANE CREATION FOR EACH DOM IMAGE CONTAINER
======================================================== */

function createPlane(container) {
  const img = container.querySelector("img");

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    uniforms: {
      ...uniforms,
      uTexture: { value: null },
      uTextureSize: { value: new THREE.Vector2(1, 1) },
      uCoverScale: { value: new THREE.Vector2(1, 1) },
      uImageSize: { value: new THREE.Vector2(1, 1) },
    },
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.visible = false;
  scene.add(mesh);

  const plane = { container, mesh, aspect: 0 };

  loader.load(img.src, (texture) => {
    if (THREE.SRGBColorSpace) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    material.uniforms.uTexture.value = texture;
    material.uniforms.uTextureSize.value.set(
      texture.image.width,
      texture.image.height
    );

    plane.aspect = texture.image.width / texture.image.height;
    updateCoverScale(plane);

    mesh.visible = true;
    img.style.opacity = "0"; // Hide original HTML img element once canvas plane takes over
    lenis.resize();
  });

  return plane;
}

const planes = [...document.querySelectorAll(".img")].map(createPlane);

/* ========================================================
   RESIZE & SYNCING PLANES WITH DOM RECTANGLES
======================================================== */

function resize() {
  viewport.width = document.documentElement.clientWidth;
  viewport.height = window.innerHeight;

  camera.left = -viewport.width / 2;
  camera.right = viewport.width / 2;
  camera.top = viewport.height / 2;
  camera.bottom = -viewport.height / 2;
  camera.updateProjectionMatrix();

  renderer.setSize(viewport.width, viewport.height);

  uniforms.uBlurRadius.value = viewport.height * config.blurRadius;
  uniforms.uAberration.value = viewport.height * config.aberration;

  planes.forEach(updateCoverScale);
}

function syncPlanes() {
  const padding = config.clampToEdge ? 0 : uniforms.uBlurRadius.value * 2;

  planes.forEach(({ container, mesh }) => {
    const bounds = container.getBoundingClientRect();

    mesh.scale.set(bounds.width + padding, bounds.height + padding, 1);

    mesh.position.set(
      bounds.left + bounds.width / 2 - viewport.width / 2,
      viewport.height / 2 - bounds.top - bounds.height / 2,
      0
    );

    mesh.material.uniforms.uImageSize.value.set(bounds.width, bounds.height);
  });
}

resize();
window.addEventListener("resize", resize);

// Render loop running on the same clock as Lenis
gsap.ticker.add(() => {
  syncPlanes();
  renderer.render(scene, camera);
});