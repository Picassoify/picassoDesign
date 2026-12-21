# Animography's Mobilo Text Editor in SVG

A Pen created on CodePen.

Original URL: [https://codepen.io/airnan/pen/JbOrbV](https://codepen.io/airnan/pen/JbOrbV).

Tap on your keyboard.  
My whole #codevember project :)  
Because sequels are always better  
Animography's Mobilo font chars exported to SVG.   
With some extra features:  
much much more characters  
Virtual keyboard support.  
Word wrapping  
font size  
not monospaced  

Please contact them if you're interested in using them  
https://animography.net/products/mobilo  

Technical stuff:  
firefox has a huge performance hit when using any kind of svg filter. Some animations use inverted masks that need a colormatrix filter.  
Some animations are in general less performant than others because of the amount of nodes they use and animate.    
Some stuff might not work in Edge because well  
