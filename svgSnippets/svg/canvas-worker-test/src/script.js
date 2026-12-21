/* Shapes */
var svgContainer = document.getElementById('svgContainer');
var animItem = bodymovin.loadAnimation({
  wrapper: svgContainer,
  animType: 'canvas',
  loop: true,
  path: 'https://labs.nearpod.com/bodymovin/demo/mixstories/data.json'
});