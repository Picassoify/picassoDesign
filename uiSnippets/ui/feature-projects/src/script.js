gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {
  // 1. Smooth Scroll (Lenis)
  const lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // 2. Element Selection
  const spotlight = document.querySelector(".spotlight");
  const counter = document.querySelector(".project-index h1");
  const imagesContainer = document.querySelector(".project-images-container");
  const projectImages = document.querySelectorAll(".project-image");
  const projectNames = document.querySelectorAll(".project-name");
  const totalProjects = projectNames.length;

  // 3. Layout Calculations
  const spotlightHeight = spotlight.offsetHeight;
  const imagesHeight = imagesContainer.offsetHeight;
  const threshold = window.innerHeight / 2; // Middle of screen

  // 4. Main ScrollTrigger
  ScrollTrigger.create({
    trigger: spotlight,
    start: "top top",
    end: "+=400%", // Extended scroll room
    pin: true,
    scrub: 1,
    onUpdate: (self) => {
      const progress = self.progress;

      // Update Counter (e.g., 01/05)
      const currentIndex = Math.min(
        Math.ceil(progress * totalProjects) || 1,
        totalProjects
      );
      counter.innerText = `${currentIndex
        .toString()
        .padStart(2, "0")}/${totalProjects.toString().padStart(2, "0")}`;

      // Move Counter & Images
      const yRange = spotlightHeight - 100; // Buffer
      gsap.set(".project-index", { y: progress * yRange });
      gsap.set(imagesContainer, {
        y: -progress * (imagesHeight - window.innerHeight)
      });

      // Spotlight Image Effect (Opacity)
      projectImages.forEach((img) => {
        const rect = img.getBoundingClientRect();
        if (rect.top < threshold && rect.bottom > threshold) {
          gsap.to(img, { opacity: 1, duration: 0.3 });
        } else {
          gsap.to(img, { opacity: 0.2, duration: 0.3 });
        }
      });

      // Sync Project Titles
      projectNames.forEach((name, i) => {
        const start = i / totalProjects;
        const end = (i + 1) / totalProjects;
        const localProgress = gsap.utils.clamp(
          0,
          1,
          (progress - start) / (end - start)
        );

        // Active Title Color & Lift
        if (localProgress > 0 && localProgress < 1) {
          name.style.color = "#fff";
        } else {
          name.style.color = "#444";
        }
        gsap.set(name, { y: -localProgress * 20 });
      });
    }
  });
});
