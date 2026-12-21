const imageUrls = [
  // Brutalist concrete architecture
  "https://images.pexels.com/photos/36868957/pexels-photo-36868957.jpeg?auto=compress&cs=tinysrgb&w=1200",
  // Editorial portrait with orange shadow on violet wall
  "https://images.pexels.com/photos/11608677/pexels-photo-11608677.jpeg?auto=compress&cs=tinysrgb&w=1200",
  // Model on red desert rock beside mirrored sphere
  "https://images.pexels.com/photos/8221274/pexels-photo-8221274.jpeg?auto=compress&cs=tinysrgb&w=1200",
  // Sculptural pendant light fixture
  "https://images.pexels.com/photos/6312362/pexels-photo-6312362.jpeg?auto=compress&cs=tinysrgb&w=1200",
  // Red beret & white jacket against orange backdrop
  "https://images.pexels.com/photos/32825246/pexels-photo-32825246.jpeg?auto=compress&cs=tinysrgb&w=1200",
  // Profile portrait in trench coat, hat & round sunglasses
  "https://images.pexels.com/photos/17040863/pexels-photo-17040863.jpeg?auto=compress&cs=tinysrgb&w=1200",
];

const config = {
  slideCount: imageUrls.length,
  slideMoveDistance: 1,
  slideHoldDistance: 0.25,
  slideEase: "power2.inOut",
  imageAspectRatio: 0.75,
  thumbnailScale: 0.35,
  thumbnailGap: 12,
  frameGutter: 15,
  entryScale: 0.25,
  entryRotation: 5,
};

const slideEase = gsap.parseEase(config.slideEase);

const slideFrame = document.querySelector(".slide-frame");
const slideWindow = document.querySelector(".slide-window");
const pastThumbnailsContainer = document.querySelector(".past-thumbnails");
const upcomingThumbnailsContainer = document.querySelector(".upcoming-thumbnails");
const scrollSpacer = document.querySelector(".scroll-spacer");

const pastThumbnails = [];
const upcomingThumbnails = [];
const slides = [];
const slideImages = [];

function createImageElement(className, src) {
  const element = document.createElement("div");
  element.className = className;

  const image = document.createElement("img");
  image.src = src;
  image.alt = "";
  image.decoding = "async";

  element.appendChild(image);
  return element;
}

// Batch DOM insertions with DocumentFragments to avoid repeated reflows
const pastFragment = document.createDocumentFragment();
const upcomingFragment = document.createDocumentFragment();
const slidesFragment = document.createDocumentFragment();

for (let i = 0; i < config.slideCount; i++) {
  const src = imageUrls[i];

  const pastThumbnail = createImageElement("thumbnail", src);
  const upcomingThumbnail = createImageElement("thumbnail", src);
  const slide = createImageElement("slide", src);

  pastFragment.appendChild(pastThumbnail);
  upcomingFragment.appendChild(upcomingThumbnail);
  slidesFragment.appendChild(slide);

  pastThumbnails.push(pastThumbnail);
  upcomingThumbnails.push(upcomingThumbnail);
  slides.push(slide);
  slideImages.push(slide.firstElementChild);
}

pastThumbnailsContainer.appendChild(pastFragment);
upcomingThumbnailsContainer.appendChild(upcomingFragment);
slideWindow.appendChild(slidesFragment);

let layout = {};

function updateLayout() {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const frameHeight = Math.round(
    Math.min(
      viewportHeight * 0.87,
      (viewportWidth * 0.8) / config.imageAspectRatio
    )
  );
  const frameWidth = Math.round(frameHeight * config.imageAspectRatio);

  const thumbnailHeight = frameHeight * config.thumbnailScale;
  const thumbnailWidth = thumbnailHeight * config.imageAspectRatio;
  const thumbnailAreaWidth = Math.max(
    0,
    (viewportWidth - frameWidth) / 2 - config.frameGutter + config.thumbnailGap
  );

  slideFrame.style.width = `${frameWidth}px`;
  slideFrame.style.height = `${frameHeight}px`;
  slideFrame.style.left = `${Math.round((viewportWidth - frameWidth) / 2)}px`;
  slideFrame.style.top = `${Math.round((viewportHeight - frameHeight) / 2)}px`;

  pastThumbnailsContainer.style.width = `${thumbnailAreaWidth}px`;
  upcomingThumbnailsContainer.style.width = `${thumbnailAreaWidth}px`;

  const thumbWidthPx = `${thumbnailWidth}px`;
  const thumbHeightPx = `${thumbnailHeight}px`;
  for (let i = 0; i < config.slideCount; i++) {
    pastThumbnails[i].style.width = thumbWidthPx;
    pastThumbnails[i].style.height = thumbHeightPx;
    upcomingThumbnails[i].style.width = thumbWidthPx;
    upcomingThumbnails[i].style.height = thumbHeightPx;
  }

  const moveDistance = viewportHeight * config.slideMoveDistance;
  const holdDistance = viewportHeight * config.slideHoldDistance;
  const totalScrollDistance =
    (config.slideCount - 1) * moveDistance +
    Math.max(0, config.slideCount - 2) * holdDistance;

  scrollSpacer.style.height = `${totalScrollDistance + viewportHeight}px`;

  layout = {
    moveDistance,
    stepDistance: moveDistance + holdDistance,
    thumbnailAreaWidth,
    thumbnailWidth,
    thumbnailSpacing: thumbnailWidth + config.thumbnailGap,
    slideWidth: slideWindow.clientWidth,
  };
}

function getSlideProgress(scrollPosition) {
  const safeScroll = Math.max(0, scrollPosition);
  const slideIndex = Math.floor(safeScroll / layout.stepDistance);
  const scrollInsideStep = safeScroll - slideIndex * layout.stepDistance;
  const moveProgress = gsap.utils.clamp(
    0,
    1,
    scrollInsideStep / layout.moveDistance
  );

  return Math.min(slideIndex + slideEase(moveProgress), config.slideCount - 1);
}

function updateSlider(scrollPosition) {
  const slideProgress = getSlideProgress(scrollPosition);

  for (let index = 0; index < config.slideCount; index++) {
    const offset = index - slideProgress;
    const entryProgress = gsap.utils.clamp(0, 1, offset);

    const pastThumbnailX =
      layout.thumbnailAreaWidth + offset * layout.thumbnailSpacing;
    const upcomingThumbnailX =
      offset * layout.thumbnailSpacing - layout.thumbnailWidth;

    pastThumbnails[index].style.transform =
      `translate3d(${pastThumbnailX}px, -50%, 0)`;
    upcomingThumbnails[index].style.transform =
      `translate3d(${upcomingThumbnailX}px, -50%, 0)`;

    const isVisible = Math.abs(offset) < 1;
    slides[index].style.opacity = isVisible ? 1 : 0;

    if (isVisible) {
      slides[index].style.transform =
        `translate3d(${offset * layout.slideWidth}px, 0, 0)`;

      const imageScale = 1 + config.entryScale * entryProgress;
      const imageRotation = config.entryRotation * entryProgress;

      slideImages[index].style.transform =
        `scale(${imageScale}) rotate(${imageRotation}deg)`;
    }
  }
}

const lenis = new Lenis();
lenis.on("scroll", ({ scroll }) => updateSlider(scroll));
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

updateLayout();
updateSlider(lenis.scroll);

window.addEventListener("resize", () => {
  updateLayout();
  updateSlider(lenis.scroll);
});