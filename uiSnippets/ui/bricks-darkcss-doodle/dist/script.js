document.addEventListener('click', function (e) {
  e.target.update && e.target.update();
});
document.addEventListener('touchstart', function (e) {
  e.target.update && e.target.update();
});