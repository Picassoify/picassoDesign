const heading = new SplitText(".section__heading", {type:"words,chars"});
const headingChars = heading.chars;

gsap.set(headingChars, {
	opacity: 0, 
	scaleY: 2, 
	yPercent: 60, 
	transformOrigin: "50% 0%"
});

gsap.to(headingChars, {
	duration: .8,
	stagger: .03,
	ease: Back.easeOut.config(2.15),
	yPercent: 0
});
gsap.to(headingChars, {
	duration: .6,
	stagger: .03,
	ease: "power2.out",
	opacity: 1,
	scaleY: 1
}, "<+=0.2");

gsap.from(".section__intro", {
	opacity: 0,
	y: 50,
	duration: 1,
	ease: "power2.out",
});