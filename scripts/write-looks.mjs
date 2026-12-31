#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "catalog", "looks.json");

function L(look, use, avoid, fits, verdict = "STUDY") {
  return { look, use, avoid, fits, verdict };
}

const brand = "Do not reuse the brand, marks, or exact layout.";
const markUse = "Study mark geometry and spacing only. Rebuild with this project's mark.";
const lockupUse = "Study lockup spacing and crop only. Rebuild with this project's mark and wordmark.";
const wordmarkUse = "Study wordmark spacing only. Rebuild with this project's type.";
const study = "Study structure, crop, type, and one action. Rebuild with this project's text and tokens.";

const looks = {
  "inspiration/ip/clean/appwrite-ip.png": L("Pink C-like Appwrite mark on a muted teal field.", markUse, brand, "mark, icon, lockup"),
  "inspiration/ip/clean/gemini-ip.webp": L("Rainbow four-point Gemini star on black.", markUse, brand, "mark, icon"),
  "inspiration/ip/clean/github-ip.webp": L("Black cat silhouette in a circle. GitHub mark.", markUse, brand, "mark, icon"),
  "inspiration/ip/clean/google-ip.webp": L("Multicolor Google G on black.", markUse, brand, "mark, icon"),
  "inspiration/ip/clean/paypal-ip.jpg": L("Overlapping blue PayPal P on white.", markUse, brand, "mark, icon"),
  "inspiration/ip/clean/razer-ip.webp": L("Green Razer snake mark on black.", markUse, brand, "mark, icon"),
  "inspiration/ip/clean/stripe-ip.jpg": L("White Stripe S on a purple square.", markUse, brand, "mark, icon"),
  "inspiration/ip/clean/vuetify-ip.svg": L("Blue Vuetify V mark. SVG source.", markUse, brand, "mark, icon"),
  "inspiration/ip/cute/854426f3f11cfb2c-american-curl-cat.png": L("Cream cartoon cat face on magenta. Cute mark study.", markUse, brand, "cute mark, mascot"),
  "inspiration/ip/cute/aebee4e0361a4ac4-munchkin-cat.png": L("Cream cartoon cat face on blue. Cute mark study.", markUse, brand, "cute mark, mascot"),
  "inspiration/ip/cute/c886fe2f9cf788a1-maltese-2.png": L("White cartoon dog face on charcoal. Cute mark study.", markUse, brand, "cute mark, mascot"),
  "inspiration/ip/simple/images (1).png": L("Simple green leaf mark on white.", markUse, brand, "mark, icon"),

  "inspiration/ip+wordmark/1f88a330-f2dc-11ef-ba23-cb79a1163fc9-Horizontal.svg": L("RAMOTION horizontal lockup: split square mark plus RAMOTION wordmark with interlocking O letters. SVG source.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/abacus-ip-word.svg": L("Red dotted mark plus ABACUS wordmark. SVG source.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/appwrite-2nd-ip-word.png": L("Stacked Appwrite lockup: overlapping pink circles with code mark, lowercase appwrite below, on green.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/appwrite-ip-word.webp": L("Horizontal Appwrite lockup: pink mark plus lowercase appwrite on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/arctodus-ip-word.svg": L("Dark bear mark plus Arctodus wordmark. SVG source.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/browserstack-ip-word.png": L("BrowserStack lockup: concentric eye mark plus white wordmark on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/cosmic-logo-dark-ip-word.svg": L("Blue atom mark plus COSMIC-JS wordmark. SVG source.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/crowdin-ip-word.png": L("Crowdin lockup: lime swirl mark plus italic crowdin wordmark on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/dealerdesk-ip-word.png": L("Dealerdesk lockup: small blue d mark plus lowercase wordmark on blue.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/deepcloud-ip-word.svg": L("Red triangle mark plus deepcloud wordmark. SVG source.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/docsearch-logo-dark-ip-word.svg": L("Purple D mark plus DOCSEARCH wordmark. SVG source.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/intervals-ip-word.svg": L("Red circle pulse mark plus Intervals. wordmark. SVG source.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/mongo-ip-word.png": L("MongoDB lockup: green leaf mark plus mongoDB wordmark on white.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/ramotion-ip-word.svg": L("Blue RAMOTION wordmark with interlocking O letters. SVG source.", wordmarkUse, brand, "wordmark, lockup"),
  "inspiration/ip+wordmark/razer-ip-word.png": L("Razer lockup: green snake mark plus RAZER wordmark on white.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/socialwick-ip-word.webp": L("SocialWick lockup: white heart mark plus SocialWick wordmark on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vbin-logo-dark.png": L("Vuetify Bin lockup: blue bars and circle mark plus VUETIFY BIN on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vlink-logo-dark.png": L("Vuetify Link lockup: linked blue loops plus VUETIFY LINK on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vmcp-logo-dark.png": L("Vuetify MCP lockup: blue robot mark plus VUETIFY MCP on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vone-logo-dark.png": L("Vuetify One lockup: gold shield mark plus VUETIFY ONE on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vplay-logo-dark.png": L("Vuetify Play lockup: blue play triangle plus VUETIFY PLAY on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vsnips-logo-dark.png": L("Vuetify Snips lockup: blue scissors mark plus VUETIFY SNIPS on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vstudio-logo-dark.png": L("Vuetify Studio lockup: blue geometric mark plus VUETIFY STUDIO on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vuetify-logo-dark.png": L("Vuetify lockup: blue V mark plus white VUETIFY wordmark on black.", lockupUse, brand, "lockup, spacing"),
  "inspiration/ip+wordmark/vuikit-logo-dark.png": L("Vuetify UI Kit lockup: blue rounded-block mark plus VUETIFY UI KIT on black.", lockupUse, brand, "lockup, spacing"),

  "inspiration/og/previews/coast.png": L("Open Graph card: centered italic serif claim, short gold rule, small brand line, dark teal field.", "Use as an OG layout study: one claim, one quiet brand line.", "Do not copy the exact wording.", "og, social card"),
  "inspiration/og/previews/fieldwork.png": L("Open Graph card: pale green field, left-aligned dark serif claim, short support line, small Fieldnotes label.", "Use as an editorial OG layout: claim, support, quiet brand.", "Do not copy the exact wording.", "og, editorial"),
  "inspiration/og/previews/folio.png": L("Open Graph card: dark floral field, centered italic serif title, small Cedar Press line.", "Use as a magazine OG layout.", "Do not copy the floral field or wording.", "og, editorial"),
  "inspiration/og/previews/frame.png": L("Open Graph card: Relay dashboard framed in a rounded card on a pale blue field.", "Use when the product UI itself is the share image.", "Do not invent dashboard numbers.", "og, product ui"),
  "inspiration/og/previews/full.png": L("Open Graph card: full-bleed Relay API traffic dashboard.", "Use when the product surface can fill the card.", "Do not invent metrics.", "og, product ui"),
  "inspiration/og/previews/monitor.png": L("Open Graph card: dark navy field, Watch your API traffic claim, Relay dashboard crop on the right.", "Use as a product OG split: claim plus real UI.", "Do not copy the Relay brand.", "og, product"),
  "inspiration/og/previews/mono.png": L("Open Graph card: pale gray field, Git basics label, large git switch -c feature command, short support line.", "Use as a technical OG card with one command.", "Do not copy the exact command unless the product is about git.", "og, technical"),
  "inspiration/og/previews/outline.png": L("Open Graph card: cream field, outlined TYPE IN MOTION display type, small Counterform line.", "Use as a type-led OG card.", "Do not copy the wording.", "og, type"),
  "inspiration/og/previews/posters.png": L("Open Graph card: yellow field, small Sunday series label, heavy RUN THE HILLS type, Track Club line.", "Use as a poster-like OG card.", "Do not copy the wording.", "og, poster"),
  "inspiration/og/previews/sky.png": L("Open Graph card: navy field with faint geometric marks, centered serif claim, North Observatory line.", "Use as a quiet editorial OG card.", "Do not copy the wording.", "og, editorial"),

  "inspiration/ui/corporate/cars.com/assets/cars.com-logo.png": L("Purple cars.com wordmark.", "Study wordmark spacing only.", brand, "wordmark"),
  "inspiration/ui/corporate/cars.com/assets/favicon.ico": L("Cars.com favicon file. Do not reuse the mark.", "Open only if a favicon crop is needed.", brand, "favicon, mark"),
  "inspiration/ui/corporate/cars.com/assets/nissan-logo.webp": L("Nissan wordmark. Do not reuse the mark.", "Study wordmark spacing only.", brand, "wordmark"),
  "inspiration/ui/corporate/cars.com/blocks/hp-sell-car.webp": L("Cars.com sell-car block: woman with phone, instant offer $12,233. A section study, not a full hero.", "Steal the short claim plus one action.", brand, "marketplace, sell flow"),
  "inspiration/ui/corporate/cars.com/blocks/PhotoshopExtension_Image (1).png": L("Gray Nissan EV cutout on transparent ground.", "Use as a vehicle photo crop study.", "Do not copy the vehicle brand.", "vehicle photo"),
  "inspiration/ui/corporate/cars.com/blocks/PhotoshopExtension_Image.png": L("Gray Kia SUV cutout on transparent ground.", "Use as a vehicle photo crop study.", "Do not copy the vehicle brand.", "vehicle photo"),
  "inspiration/ui/corporate/cars.com/thumb/202208-private-car-sale-scaled.webp": L("Illustration of two people exchanging keys for a private car sale.", "Use as a marketplace illustration study.", brand, "illustration"),
  "inspiration/ui/corporate/cars.com/ui/01.png": L("Cars.com category browse: EV tiles and popular categories.", "Steal category tiles and browse rhythm.", brand, "marketplace, browse"),
  "inspiration/ui/corporate/cars.com/ui/02.png": L("Cars.com EV tiles plus sell, budget, and value cards.", "Steal card groups under a browse hero.", brand, "marketplace"),
  "inspiration/ui/corporate/cars.com/ui/03.png": L("Cars.com trending searches, research/compare cards, compare top rated vehicles.", "Steal research and compare entry points.", brand, "marketplace, compare"),
  "inspiration/ui/corporate/cars.com/ui/04.png": L("Cars.com news and reviews photo grid plus trending list.", "Steal editorial cards beside a trending list.", brand, "marketplace, editorial"),
  "inspiration/ui/corporate/cars.com/ui/05.png": L("Cars.com popular searches accordion plus start of dark footer.", "Steal accordion search lists. Not a hero.", brand, "marketplace, accordion"),
  "inspiration/ui/corporate/cars.com/ui/06.png": L("Cars.com dark footer link columns, popular models, legal row. The page ends here.", "Steal footer columns and legal row.", brand, "footer"),
  "inspiration/ui/corporate/cars.com/ui/07.png": L("Cars.com Buy mega menu open over a hero search form.", "Steal mega-menu structure. Not a closed hero.", brand, "mega menu, search"),
  "inspiration/ui/corporate/cars.com/ui/08.png": L("Cars.com listing grid with filter rail, vehicle cards, save search.", "Steal filter rail plus result cards.", brand, "listing, filters"),
  "inspiration/ui/corporate/cars.com/ui/09.png": L("Cars.com for-sale search form with make, body, and electric tabs.", "Steal tabbed search form.", brand, "search form"),
  "inspiration/ui/corporate/cars.com/ui/10.png": L("Cars.com sell-your-car hero: Sell your car your way, instant offer $12,233, numbered steps.", "Steal the sell flow steps.", brand, "sell flow, hero"),
  "inspiration/ui/corporate/cars.com/ui/11.png": L("Cars.com license plate or VIN estimate form plus sell advice.", "Steal estimate form plus advice.", brand, "form"),
  "inspiration/ui/corporate/cars.com/ui/12.png": L("Cars.com new-car search hero: Find your next new car, Kia Sorento Hybrid, gray SUV photo.", "Steal the search hero: selects plus one photo.", brand, "hero, search"),
  "inspiration/ui/corporate/cars.com/ui/13.png": L("Cars.com American-made index banner plus recommendations carousel with pill filters.", "Steal pill filters plus carousel.", brand, "carousel, filters"),
  "inspiration/ui/corporate/cars.com/ui/14.png": L("Cars.com Nissan Leaf award card plus browse new cars by brand.", "Steal award card plus brand row.", brand, "cards"),
  "inspiration/ui/corporate/cars.com/ui/15.png": L("Cars.com Dealers near you row.", "Steal local dealer row.", brand, "local, cards"),
  "inspiration/ui/corporate/cars.com/ui/16.png": L("Cars.com Sign in or create an account modal. Not a hero.", "Steal modal structure. Not a hero.", brand, "modal, sign in"),
  "inspiration/ui/corporate/cars.com/ui/17.png": L("Cars.com account drawer: Sign in, Create account, Garage, Messages. Not a hero.", "Steal account drawer. Not a hero.", brand, "drawer, account"),
  "inspiration/ui/corporate/cars.com/ui/18.png": L("Cars.com mobile listing with empty-result helper.", "Steal empty-result helper on mobile.", brand, "mobile, empty state"),
  "inspiration/ui/corporate/cars.com/ui/19.png": L("Cars.com mobile account drawer. Not a hero.", "Steal mobile account drawer.", brand, "mobile, drawer"),
  "inspiration/ui/corporate/cars.com/ui/20.png": L("Cars.com mobile Menu: Buy, Sell, Explore, Research, Finance. Not a hero.", "Steal mobile menu structure.", brand, "mobile menu"),
  "inspiration/ui/corporate/cars.com/ui/21.png": L("Cars.com mobile Buy submenu. Not a hero.", "Steal nested mobile submenu.", brand, "mobile menu"),

  "inspiration/ui/food/benusf.com/assets/bg.webp": L("Pale line-drawn floral repeat. Benu background.", "Use as a quiet pattern field study.", brand, "pattern, hospitality"),
  "inspiration/ui/food/benusf.com/assets/favicon.webp": L("Lowercase b favicon. Benu.", "Study favicon crop only.", brand, "favicon"),
  "inspiration/ui/food/benusf.com/assets/logo.webp": L("Lowercase benu wordmark.", "Study quiet wordmark spacing.", brand, "wordmark"),
  "inspiration/ui/food/benusf.com/ui/01.png": L("Pale floral line-pattern field with lowercase benu at bottom left. Almost no UI chrome.", "Steal the quiet field and small wordmark.", brand, "hospitality, pattern"),
  "inspiration/ui/food/benusf.com/ui/02.png": L("Benu reservation policy copy, lowercase nav, dietary restrictions button.", "Steal quiet policy copy and one action.", brand, "hospitality, policy"),
  "inspiration/ui/food/benusf.com/ui/03.png": L("Benu awards, hours, and price list.", "Steal hours and price list rhythm.", brand, "hospitality, hours"),
  "inspiration/ui/food/benusf.com/ui/04.png": L("Benu menu video of a bowl plus wine list copy.", "Steal menu media plus list copy.", brand, "menu"),
  "inspiration/ui/food/benusf.com/ui/05.png": L("Benu shop: book, gift certificate, charcoal.", "Steal shop product row.", brand, "shop"),
  "inspiration/ui/food/benusf.com/ui/06.png": L("Benu team bios.", "Steal team bio layout.", brand, "team"),

  "inspiration/ui/food/farmish/farmish.webp": L("Primal Pastures farm hero: full-bleed pasture photo, centered serif claim, one pill CTA, stamp badges.", "Steal the pasture hero: photo, one claim, one shop action.", brand, "food hero, farm"),
  "inspiration/ui/food/farmish/farmish-beer.webp": L("Meli founder quote, portrait, pour photo, Buy Our Beer. Not a farm hero.", "Steal quote plus product photo section.", brand, "about, product"),
  "inspiration/ui/food/farmish/farmish-beer2.webp": L("Meli about copy, pour photo, and founder portrait. Not a farm hero.", "Steal about copy beside product photos.", brand, "about"),
  "inspiration/ui/food/farmish/farmish-beer3.webp": L("Brown product hero with a can, Find Our Beer and Our Story.", "Steal product hero with one can and one action.", brand, "product hero"),
  "inspiration/ui/food/farmish/farmish-beer4.png": L("Paper-note FAQ cards on brown: gluten free, shipping, shelf life, order arrival, nutrition, celiac.", "Steal FAQ card grid.", brand, "faq"),
  "inspiration/ui/food/farmish/farmish-beer5.png": L("Subscribe plus dark footer with meli wordmark. The page ends here.", "Steal subscribe plus footer.", brand, "footer, subscribe"),
  "inspiration/ui/food/farmish/farmish-beer6.webp": L("Three framed lifestyle photos with captions.", "Steal framed photo row.", brand, "gallery"),

  "inspiration/ui/food/foodbar/foodbar1.png": L("Restaurant photo collage hero of fried chicken sandwich, cake, beers, tacos, interior.", "Steal photo collage hero. Food photography does the selling.", brand, "food hero, collage"),
  "inspiration/ui/food/foodbar/foodbar2.png": L("San Francisco Brewing Co reviews carousel on a dark field plus a map.", "Steal reviews plus map section.", brand, "reviews, map"),
  "inspiration/ui/food/foodbar/foodbar3.png": L("Takeout split: Fresh flavor ready to go, ORDER, skewer photo.", "Steal takeout split.", brand, "takeout"),
  "inspiration/ui/food/foodbar/foodbar4.png": L("Catering split: pizza photo, CATERING, start of Celebrate with us.", "Steal catering split.", brand, "catering"),
  "inspiration/ui/food/foodbar/foodbar5.png": L("Make a reservation band with one orange RESERVATIONS button.", "Steal reservation band.", brand, "reservation"),
  "inspiration/ui/food/foodbar/foodbar6.png": L("Mobile about/video in responsive preview chrome, LEARN MORE.", "Steal mobile about crop.", brand, "mobile, about"),
  "inspiration/ui/food/foodbar/foodbar7.png": L("Mobile catering photo plus CATERING.", "Steal photo plus one CTA.", brand, "catering"),
  "inspiration/ui/food/foodbar/foodbar8.png": L("Mobile order carousel plus ORDER.", "Steal order carousel.", brand, "order"),
  "inspiration/ui/food/foodbar/foodbar9.png": L("Mobile food photo collage.", "Steal food photo collage.", brand, "gallery"),
  "inspiration/ui/food/foodbar/foodbar10.png": L("Desktop menu two-column cards with prices.", "Steal menu card grid.", brand, "menu"),
  "inspiration/ui/food/foodbar/foodbar11.png": L("Mobile events pinboard and calendar.", "Steal events pinboard.", brand, "events, mobile"),

  "inspiration/ui/food/mex-food/mex-food.png": L("La Más Querida restaurant hero: dark header, gold wordmark, top banner Piña colada mexicana on Story Road, split photo of loaded tostadas, Tradition meets modern craft copy, yellow View menu CTA.", "Steal split food hero: photo, short claim, one menu action.", brand, "food hero"),
  "inspiration/ui/food/mex-food/mex-food2.png": L("From the cocina dish grid of plated Mexican dishes on dark. Not a hero.", "Steal dish grid with photo then caption.", brand, "menu, gallery"),
  "inspiration/ui/food/mex-food/mex-food3.png": L("Yellow rewards split with octopus photo plus dark FAQ accordion.", "Steal rewards split plus FAQ.", brand, "rewards, faq"),
  "inspiration/ui/food/mex-food/mex-food5.png": L("Our location map card plus dark footer with QR and socials. The page ends here.", "Steal location plus footer.", brand, "map, footer"),

  "inspiration/ui/food/modernfood/modernfood.png": L("LILO restaurant hero: dark field, plated tart on a stone pedestal, thin nav.", "Steal dark food hero with one dish and one reserve action.", brand, "food hero"),
  "inspiration/ui/food/modernfood/modernfood2.png": L("Find Us map of Carlsbad coastline.", "Steal location map section.", brand, "map"),
  "inspiration/ui/food/modernfood/modernfood3.png": L("Dark footer with address, contact, jobs, hours, and flower mark. The page ends here.", "Steal dark footer columns.", brand, "footer"),

  "inspiration/ui/food/sepiachicago.com/assets/sepia_logo.webp": L("White SEPIA wordmark with flourishes on black.", "Study wordmark spacing only.", brand, "wordmark"),
  "inspiration/ui/food/sepiachicago.com/assets/round-table_v02.webp": L("Dark private dining nook with woven pendant.", "Use as interior photo crop.", brand, "interior photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-07-21_Sepia_Ricotta-Cappelletti-6811.webp": L("Ricotta cappelletti bowl with tomatoes and fried garnish.", "Use as dish photography crop.", brand, "dish photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-07-21_Sepia_Lamb-Saddle-6872.webp": L("Lamb saddle toast with fish and green sauce swirl.", "Use as dish photography crop.", brand, "dish photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-07-21_Sepia_Caviar-Krug-7032.webp": L("Champagne bottle, glass, and caviar bowl.", "Use as drink and caviar crop.", brand, "drink photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-02-19_Sepia_Ingredient_Sea-Buckthorn-39455+(1).webp": L("Full-bleed orange sea buckthorn berries.", "Use as ingredient photo crop.", brand, "ingredient photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-02-19_Sepia_Scallop-39477+(1).webp": L("Scallop in shell on a ridged white plate.", "Use as dish photography crop.", brand, "dish photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-02-19_Sepia_Space_Interior-39705+(1).webp": L("Dining room with backlit wine racks.", "Use as interior photo crop.", brand, "interior photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-02-19_Sepia_Sablefish-39550+(1).webp": L("Sablefish plated with sauce pour.", "Use as dish photography crop.", brand, "dish photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2025-12-03_Sepia_Cocktail_Tech-Noir_68697+(1).webp": L("Ribbed cocktail glass with dried garnish.", "Use as drink photography crop.", brand, "drink photo"),
  "inspiration/ui/food/sepiachicago.com/assets/2026-02-19_Sepia_Snacks-39628+(1).webp": L("Overhead snack spread.", "Use as snack photography crop.", brand, "dish photo"),
  "inspiration/ui/food/sepiachicago.com/ui/01.png": L("Sepia restaurant: dark header, marble table photo, split modal with dish image and two stacked CTAs.", "Steal the reservation modal over a food photo.", brand, "food hero, reservation"),
  "inspiration/ui/food/sepiachicago.com/ui/02.png": L("Full-bleed dish photo of a plated tart with green piped garnish under a dark SEPIA header.", "Steal full-bleed dish crop.", brand, "food photo"),
  "inspiration/ui/food/sepiachicago.com/ui/03.png": L("Header crop only: SEPIA wordmark and nav on dark brown. Not a hero.", "Steal header spacing.", brand, "header"),
  "inspiration/ui/food/sepiachicago.com/ui/04.png": L("About dropdown: FAQ, Team, Press, Careers, Directions.", "Steal about dropdown.", brand, "dropdown, nav"),
  "inspiration/ui/food/sepiachicago.com/ui/05.png": L("About copy plus JOIN OUR MAILING LIST.", "Steal about copy plus one CTA.", brand, "about"),
  "inspiration/ui/food/sepiachicago.com/ui/06.png": L("2x3 photo grid of dishes, interior, and ingredients.", "Steal photo grid.", brand, "gallery"),
  "inspiration/ui/food/sepiachicago.com/ui/07.png": L("Second photo grid of dishes and interior.", "Steal photo grid.", brand, "gallery"),
  "inspiration/ui/food/sepiachicago.com/ui/08.png": L("Dark footer with flower mark, address, hours. The page ends here.", "Steal dark footer.", brand, "footer"),
  "inspiration/ui/food/sepiachicago.com/ui/09.png": L("MENUS page with dish photos then captions.", "Steal menu photo then caption.", brand, "menu"),
  "inspiration/ui/food/sepiachicago.com/ui/10.png": L("Wine by the glass and wine list photos plus seasonal copy.", "Steal wine list layout.", brand, "menu, wine"),
  "inspiration/ui/food/sepiachicago.com/ui/11.png": L("NYE two-column dish cards.", "Steal two-column dish cards.", brand, "menu, event"),
  "inspiration/ui/food/sepiachicago.com/ui/12.png": L("Dinner tasting menu text.", "Steal tasting menu type.", brand, "menu"),
  "inspiration/ui/food/sepiachicago.com/ui/13.png": L("Tasting menu continuation with dessert and chef credits.", "Steal tasting menu type.", brand, "menu"),
  "inspiration/ui/food/sepiachicago.com/ui/14.png": L("NYE happenings split with photo and copy.", "Steal event split with two reservation times.", brand, "event, reservation"),
  "inspiration/ui/food/sepiachicago.com/ui/15.png": L("NYE happenings continuation with VIEW THE MENUS and RESERVE EARLY/LATE.", "Steal event split.", brand, "event"),
  "inspiration/ui/food/sepiachicago.com/ui/16.png": L("Previous happenings Sepia x Zaragoza poster.", "Steal event poster card.", brand, "event"),
  "inspiration/ui/food/sepiachicago.com/ui/17.png": L("Previous happenings In Good Spirits bottle photo.", "Steal event photo card.", brand, "event"),
  "inspiration/ui/food/sepiachicago.com/ui/18.png": L("Subscribe email plus SIGN UP.", "Steal subscribe row.", brand, "subscribe"),
  "inspiration/ui/food/sepiachicago.com/ui/19.png": L("Private dining room photo plus PRIVATE DINING MENU.", "Steal private dining split.", brand, "private dining"),
  "inspiration/ui/food/sepiachicago.com/ui/20.png": L("Private dining 2x5 photo grid plus inquiry copy.", "Steal photo grid.", brand, "gallery"),
  "inspiration/ui/food/sepiachicago.com/ui/21.png": L("FAQ accordion.", "Steal FAQ accordion.", brand, "faq, accordion"),
  "inspiration/ui/food/sepiachicago.com/ui/22.png": L("Directions map plus address.", "Steal map plus address.", brand, "map"),
  "inspiration/ui/food/sepiachicago.com/ui/23.png": L("Press grid with Michelin and Wine Spectator.", "Steal press grid.", brand, "press"),
  "inspiration/ui/food/sepiachicago.com/ui/24.png": L("Gallery FOOD and DRINK / The RESTAURANT split.", "Steal gallery split.", brand, "gallery"),

  "inspiration/ui/food/simplefood/simplefood1.png": L("Providence hero dish photo of shrimp in a salt pan.", "Steal quiet food hero with one dish.", brand, "food hero"),
  "inspiration/ui/food/simplefood/simplefood2.png": L("Dinner hours plus shell drawing, with directions starting below.", "Steal hours plus illustration.", brand, "hours"),
  "inspiration/ui/food/simplefood/simplefood3.png": L("Directions map plus shell drawing and footer start.", "Steal map plus illustration.", brand, "map"),
  "inspiration/ui/food/simplefood/simplefood5.png": L("Reservations plus fish drawings.", "Steal reservation section.", brand, "reservation"),

  "inspiration/ui/modern/modern-about-us.webp": L("Maloot collage of venue photos plus about copy on gray-green.", "Steal photo collage plus about copy.", brand, "about"),
  "inspiration/ui/modern/modern-cards.webp": L("Flamingo Estate two product cards.", "Steal two product cards.", brand, "product cards"),
  "inspiration/ui/modern/modern-cta.webp": L("Jewelry membership CTA band.", "Steal membership CTA band.", brand, "cta"),
  "inspiration/ui/modern/modern-cta2.webp": L("Three-step subscribe.", "Steal three-step subscribe.", brand, "subscribe"),
  "inspiration/ui/modern/modern-cta3.webp": L("TwelveLabs news cards.", "Steal news card row.", brand, "news, cards"),
  "inspiration/ui/modern/modern-footer.webp": L("Flamingo Estate dark green footer: five link columns, email subscribe, social icons, centered mark, legal row.", "Steal footer columns and legal row.", brand, "footer"),
  "inspiration/ui/modern/modern-plans.png": L("Three-tier pricing: Free, Developer, Enterprise.", "Steal pricing comparison. Use real prices only.", brand, "pricing"),
  "inspiration/ui/modern/modern-product-cards.webp": L("Soap brick product cards.", "Steal product card grid.", brand, "product cards"),
  "inspiration/ui/modern/product-cards.webp": L("Framed art shop cards.", "Steal framed product cards.", brand, "product cards"),
  "inspiration/ui/modern/simple-faq.webp": L("FAQ accordion.", "Steal FAQ accordion.", brand, "faq, accordion"),
  "inspiration/ui/modern/simple-minimal1.png": L("Anduril defense hero: black field, orange geometric crop, large white claim, domain nav.", "Steal dark hero: one claim, domain nav, one geometric crop.", brand, "hero, dark"),
  "inspiration/ui/modern/simple-minimal2.png": L("Anduril mobile hero crop.", "Steal mobile hero crop.", brand, "mobile hero"),
  "inspiration/ui/modern/simple-minimal3.png": L("Anduril sky photo section.", "Steal full-bleed photo section.", brand, "photo section"),
  "inspiration/ui/modern/simple-minimal4.png": L("Anduril product grid.", "Steal product grid.", brand, "product grid"),
  "inspiration/ui/modern/simple-minimal5.png": L("Anduril editorial cards.", "Steal editorial cards.", brand, "editorial cards"),

  "inspiration/ui/playful/sega/sega-1.png": L("SEGA winter sale hero: dark nav, illustrated collage, SAVE ON SELECT TITLES, two angled CTAs.", "Steal entertainment hero energy. Rebuild the collage with this project's art.", brand, "playful hero"),
  "inspiration/ui/playful/sega/sega-2.png": L("SEGA Our Worlds collage.", "Steal worlds collage.", brand, "playful, collage"),
  "inspiration/ui/playful/sega/sega-3.png": L("SEGA new game release cards.", "Steal release cards.", brand, "cards"),
  "inspiration/ui/playful/sega/sega-4.png": L("SEGA news cards plus see-all games.", "Steal news cards.", brand, "news"),
  "inspiration/ui/playful/sega/sega-5.png": L("SEGA trailers plus newsletter.", "Steal trailer row plus newsletter.", brand, "trailers, subscribe"),
  "inspiration/ui/playful/sega/sega-6.png": L("SEGA mobile winter sale hero.", "Steal mobile hero crop.", brand, "mobile hero"),
  "inspiration/ui/playful/sega/sega-7.png": L("SEGA mobile worlds card.", "Steal mobile card.", brand, "mobile"),
  "inspiration/ui/playful/sega/sega-8.png": L("SEGA mobile game card.", "Steal mobile game card.", brand, "mobile"),

  "inspiration/ui/saas/clean-saas1.png": L("Stripe-like commerce proof band: large centered claim, four metrics, purple radial burst.", "Steal the metric rhythm. Use real stats only.", brand, "saas, proof"),
  "inspiration/ui/saas/clean-saas2.png": L("Stripe customer-story carousel with Lovable, Gamma, Runway, Supabase cards.", "Steal the card rhythm. Do not copy the logos.", brand, "saas, stories"),
  "inspiration/ui/saas/clean-simple-modern1.png": L("Codex launch hero on purple gradient: centered claim, one filled download CTA, one quiet secondary.", "Steal the claim and two actions.", brand, "saas hero"),
  "inspiration/ui/saas/clean-simple-modern2.png": L("Codex surface grid: four product cards, one action per card. Not a single-claim hero.", "Steal the card rhythm.", brand, "saas, cards"),
  "inspiration/ui/saas/clean-simple-modern3.png": L("Codex hero on blue-purple gradient with trusted logos.", "Steal claim plus logo strip. Do not copy the logos.", brand, "saas hero"),
  "inspiration/ui/saas/clean-simple-modern4.png": L("Codex plugins logo strip on black: Bring Codex directly to your workflows, Browse plugins.", "Steal plugin strip. Do not copy the logos.", brand, "saas, plugins"),
  "inspiration/ui/saas/clean-simple-modern5.png": L("ChatGPT-like composer: Where should we start?, Chat/Task pills, three prompt suggestions.", "Steal composer plus prompt suggestions.", brand, "saas, composer"),
  "inspiration/ui/saas/clean-simple-modern6.png": L("Colorful bot blobs: Work with Bots like teammates.", "Steal character row only if the product has real bots.", brand, "saas, characters"),
  "inspiration/ui/saas/clean-simple-modern7.png": L("Kimi composer with tool pills.", "Steal composer plus tool pills.", brand, "saas, composer"),
  "inspiration/ui/saas/clean-simple-modern8.png": L("Kimi sidebar plus More menu.", "Steal sidebar plus overflow menu.", brand, "saas, sidebar"),
  "inspiration/ui/saas/clean-simple-modern9.png": L("Kimi Get App QR.", "Steal get-app QR panel.", brand, "saas, qr"),
  "inspiration/ui/saas/mango.png": L("MongoDB proof band: customer logos, one quote, two metrics.", "Steal the proof rhythm. Do not copy the logos or invent stats.", brand, "saas, proof"),
  "inspiration/ui/saas/mango2.png": L("MongoDB Atlas hero on dark navy with logo strip.", "Steal the claim and one action. Do not copy the logos.", brand, "saas hero"),
  "inspiration/ui/saas/simple-clean-rate-experience.png": L("In-product rating prompt: one question, five-step scale, close control. Not a hero.", "Steal the rating prompt.", brand, "rating"),
  "inspiration/ui/saas/simple-clean-topl-line-icons.png": L("Vertical icon rail: stacked line icons, one marked active. App chrome, not a hero.", "Steal icon rail.", brand, "app chrome"),
  "inspiration/ui/saas/simple-clean-topl-lineicons-hover.png": L("Vertical icon rail hover: the active icon reveals a Scheduled label. App chrome, not a hero.", "Steal hover label on icon rail.", brand, "app chrome, hover"),
  "inspiration/ui/saas/simple-clean-topr-buttons.png": L("Three header actions: quiet Get app, filled Upgrade, quiet icon. A control crop, not a hero.", "Steal header action cluster.", brand, "header, buttons"),
  "inspiration/ui/saas/simple-minimal6.png": L("Anduril footer: black field, three link columns, legal row, contact. The page ends here. Not a hero.", "Steal dark footer.", brand, "footer"),
  "inspiration/ui/saas/simple-minimal7.png": L("Anduril product menu: dark mega panel, domain label, short definition, three product lines. Not a hero.", "Steal product mega menu.", brand, "mega menu"),
  "inspiration/ui/saas/simple-minimal8-mobile-nav-menu.png": L("Anduril mobile menu: black field, large stacked links, contact and social at the bottom, close X.", "Steal mobile menu.", brand, "mobile menu"),
  "inspiration/ui/saas/simple-sass-mobile-nav-menu-popped-out.png": L("Appwrite mobile menu open: dark panel, stacked links, close control. This is a menu state, not a hero.", "Steal mobile menu.", brand, "mobile menu"),
  "inspiration/ui/saas/simple-sass2-hero.png": L("Appwrite dark hero: Backend and hosting for everything you build, pink Start project, dark editor crop.", "Steal dark SaaS hero: two-line claim, one filled CTA, product UI peeking from the bottom.", brand, "saas hero"),
  "inspiration/ui/saas/simple-sass3-section2.png": L("Appwrite product grid: Storage, Functions, Messaging, Realtime, Domains, Sites.", "Steal product grid.", brand, "saas, grid"),
  "inspiration/ui/saas/simple-sass4-section.png": L("Appwrite Analytics and Monitors section.", "Steal analytics section.", brand, "saas, analytics"),
  "inspiration/ui/saas/simple-sass5-mobile-hero.png": L("Appwrite mobile hero crop: hamburger, wordmark, Sign in, filled Sign up, stacked two-tone claim.", "Steal mobile hero crop.", brand, "mobile hero"),

  "inspiration/uiBlocks/block-01.webp": L("Muse ticket-booking chat with seat map, two reply pills, Open browser.", "Steal chat plus in-thread product card.", brand, "chat, ui block"),
  "inspiration/uiBlocks/block-02.webp": L("Muse field-trip form plus sneaker restock chat.", "Steal chat with document card.", brand, "chat, ui block"),
  "inspiration/uiBlocks/block-03.webp": L("Blurred app-icon grid with sharp center icons.", "Steal focus treatment on an icon grid.", brand, "icons, focus"),
  "inspiration/uiBlocks/block-04.webp": L("Goals checklist plus Ideas cards.", "Steal checklist plus idea cards.", brand, "checklist, cards"),
  "inspiration/uiBlocks/block-05.webp": L("Muse stroller checkout Allow/Deny.", "Steal checkout confirmation with Allow and Deny.", brand, "checkout, confirm"),
  "inspiration/uiBlocks/block-06.webp": L("Secure credentials store login: site, email, password, Enter, Cancel.", "Steal credential form.", brand, "login, form"),
  "inspiration/uiBlocks/example-of-blocks-being-used/01.png": L("Muse ticket chat block beside marketing copy: Every user receives their own cloud computer.", "Steal block plus claim split.", brand, "marketing, ui block"),
  "inspiration/uiBlocks/example-of-blocks-being-used/02.png": L("Personal capable and effortless beside field-trip and sneaker chat.", "Steal block plus claim split.", brand, "marketing, ui block"),
  "inspiration/uiBlocks/example-of-blocks-being-used/03.png": L("Stay in control of what your agent does beside stroller checkout Allow/Deny.", "Steal block plus claim split.", brand, "marketing, ui block"),
  "inspiration/uiBlocks/example-of-blocks-being-used/04.png": L("An agent you can trust beside a secure credentials store.", "Steal block plus claim split.", brand, "marketing, ui block"),
  "inspiration/uiBlocks/example-of-blocks-being-used/05.png": L("Proactively helps with goals beside Goals and Ideas cards.", "Steal block plus claim split.", brand, "marketing, ui block"),
  "inspiration/uiBlocks/example-of-blocks-being-used/06.png": L("Connects to your apps beside a blurred and sharp app-icon grid.", "Steal block plus claim split.", brand, "marketing, ui block"),

  "inspiration/uiScreenshots/grain-ui-01.webp": L("Codex PR summary UI on a grain field.", "Steal grain behind real product UI.", "Do not copy the Codex UI.", "grain, product ui"),
  "inspiration/uiScreenshots/grain-ui-02.webp": L("Codex diff plus chat on a purple grain field.", "Steal grain behind real product UI.", "Do not copy the Codex UI.", "grain, product ui"),
  "inspiration/uiScreenshots/grain-ui-03.webp": L("Codex mobile project list on purple grain.", "Steal grain behind mobile product UI.", "Do not copy the Codex UI.", "grain, mobile ui"),
  "inspiration/uiScreenshots/grain-ui-04.webp": L("Codex desktop chat and diff on purple grain.", "Steal grain behind desktop product UI.", "Do not copy the Codex UI.", "grain, product ui"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-01.png": L("Rust-to-cream grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-02.png": L("Mint-to-teal grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-03.png": L("Navy grain gradient.", "Use as a dark grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-04.png": L("Rust-to-peach grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-05.png": L("Pink-to-purple grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-06.png": L("Lavender-to-indigo grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-07.png": L("Pale blue-to-navy grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-08.png": L("Rose-to-burgundy grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-09.png": L("Magenta-to-pale pink grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
  "inspiration/uiScreenshots/grainBgs/grain-bg-10.png": L("Pale pink-to-burgundy grain gradient.", "Use as a grain background. Keep text readable.", "Do not hide content under heavy grain.", "grain, background"),
};

for (let i = 1; i <= 12; i++) {
  const n = String(i).padStart(3, "0");
  looks[`inspiration/uiScreenshots/grainBgs/grainTile/grain-tile-${n}.png`] = L(
    "Dark grain overlay field. The tile reads nearly black.",
    "Use as a dark grain overlay. Keep small text readable.",
    "Do not treat this as a visible pattern tile.",
    "grain, overlay"
  );
}

looks["inspiration/wordmark/gemini-wordmark.webp"] = L("Blue Gemini wordmark with star on black.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/github-wordmark.webp"] = L("Dark GitHub wordmark file. Open on a light ground. The mark is hard to read on a black field.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/google-wordmark.webp"] = L("Multicolor Google wordmark on white.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/paypal-wordmark.png"] = L("Black PayPal wordmark on white.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/razer-wordmark.png"] = L("Green Razer stencil wordmark on black.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/spacex-wordmark.png"] = L("Blue SpaceX wordmark with slash on black.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/stripe-wordmark.png"] = L("Purple Stripe wordmark on black.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/zelle-wordmark.jpg"] = L("Purple Zelle wordmark on white.", wordmarkUse, brand, "wordmark");
looks["inspiration/wordmark/zoho-wordmark.png"] = L("ZOHO wordmark in colored blocks on black.", wordmarkUse, brand, "wordmark");

const textures = {
  "textures/brickwall.png": "Pale embossed white brick.",
  "textures/crossline-dots.png": "Light gray herringbone of short diagonal strokes.",
  "textures/diagonal-striped-brick.png": "Gray diagonal striped brick herringbone.",
  "textures/diagonales_decalees.png": "Near-transparent dark offset diagonal dashes.",
  "textures/double-bubble.png": "Light gray linked circles.",
  "textures/foggy-birds.png": "Gray field with white bird silhouettes.",
  "textures/food.png": "Mustard yellow with white food doodles.",
  "textures/gplay.png": "Grayscale triangle mosaic.",
  "textures/gray-floral.png": "Pale floral repeat.",
  "textures/green-dust-and-scratches.png": "White and cyan scratch overlay on black.",
  "textures/green-fibers.png": "Dark green herringbone fabric.",
  "textures/hypnotize.webp": "Pale concentric geometric.",
  "textures/inspiration-geometry.png": "Gray horizontal bars and circles.",
  "textures/my-little-plaid.png": "Pale plaid.",
  "textures/nice_snow.webp": "Faint snowflake field.",
  "textures/padded.png": "Dark navy quilted diamond.",
  "textures/pipes.png": "Pale isometric pipe maze.",
  "textures/psychedelic.png": "Pale swirling organic line field.",
  "textures/random-grey-variations.png": "Black field with small cyan and white rectangular dashes.",
  "textures/repeated-square.png": "Pale dotted square grid.",
  "textures/ripples.png": "Pale diagonal wave lines.",
  "textures/sports.png": "Pale sports-equipment doodles.",
  "textures/stripes-light.png": "Pale diagonal stripes.",
  "textures/subtle-white-feathers.png": "Gray field with dark feather-like strokes.",
  "textures/swirl.png": "Pale horizontal smudge bands.",
  "textures/swirl_pattern.png": "Pale concentric scallop or scale repeat.",
  "textures/tasky.png": "Tiny 10x10 black alpha tile. Scaled up, a pixel chevron appears.",
  "textures/tiny-squares.png": "Pale dotted grid.",
  "textures/vichy.png": "High-contrast diamond or argyle lattice.",
  "textures/what-the-hex.webp": "Pale hex and star lattice.",
  "textures/white-tiles.png": "Pale embossed diamond tile.",
  "textures/white-waves.webp": "Pale horizontal wave lines.",
  "textures/xv.png": "Gray speckled field with pale leaf silhouettes.",
  "textures/zig-zag.png": "Black field with gray pixel chevron.",
};
for (const [rel, look] of Object.entries(textures)) {
  const fits = /grain|scratch|dust|noise/i.test(`${rel} ${look}`) ? "texture, pattern, grain" : "texture, pattern";
  looks[rel] = L(look, "Inspect one tile. Keep small text readable with and without the treatment.", "Do not hide content under a loud pattern.", fits, "USE");
}

const knowledge = {
  "knowledge/color-theory.webp": ["Color wheel, mixing models, meanings, properties, and relationships.", "Read knowledge/color.md first, then open this diagram if needed."],
  "knowledge/color-theory-constrats-of-saturation-2.jpg": ["Tint, tone, shade, chroma, and value range from pure color to gray.", "Read knowledge/color.md first."],
  "knowledge/color.md": ["Palette, contrast, tint, tone, shade, and remapping leftover source hues when media drives the page color.", "Read this note before choosing a palette."],
  "knowledge/composition-guide.jpg": ["Beginner composition grid: thirds, golden section, triangles, spiral, cross, focal mass, V, diagonal, radial, L, compound curve, pyramid, circular.", "Read knowledge/composition.md first."],
  "knowledge/composition-theory.jpg": ["Labeled scaffolds including rule of thirds, triangle, C shape, golden ratio, diagonal, cross, tunnel, golden triangle, action line.", "Read knowledge/composition.md first."],
  "knowledge/composition.md": ["Layout scaffolds and where the eye goes first, second, and last.", "Read this note when layout is the problem."],
  "knowledge/copy.md": ["Cut AI writing patterns from UI copy, titles, film text, and replies.", "Read this note when writing product copy."],
  "knowledge/gestalt-principles.png": ["Gestalt grouping: Prägnanz, similarity, proximity, closure, continuity, figure/ground, focal point, common region, common fate.", "Read knowledge/gestalt.md first."],
  "knowledge/gestalt.md": ["Grouping and hierarchy: proximity, similarity, closure, figure and ground.", "Read this note when grouping is the problem."],
  "knowledge/interface.md": ["Interface production: sticky header, flush footer, hover hit testing, palette remapping, mobile menu, page length.", "Read this note when a page fails in the browser after it looks styled."],
  "knowledge/light.md": ["Light, form, highlight, and shadow.", "Read this note when lighting or form is the problem."],
  "knowledge/negative-space-example.webp": ["Painted pear: subject mass against a quieter field. Empty space is part of the composition.", "Read knowledge/space.md first."],
  "knowledge/negative-space-example2.webp": ["Sketchbook of paperclip field, chair, and flower vase with red-outlined leftover shapes.", "Read knowledge/space.md first."],
  "knowledge/proportion-scale.jpg": ["Human head proportions: eyes at midline, nose and mouth fractions.", "Read knowledge/proportion.md first."],
  "knowledge/proportion-theory.jpg": ["Historical Venus figure drawing with labeled body measurements.", "Read knowledge/proportion.md first."],
  "knowledge/proportion.md": ["Scale and proportion.", "Read this note when scale is the problem."],
  "knowledge/README.md": ["Table mapping notes to images. Read the markdown first.", "Start here for knowledge, then open the matching note."],
  "knowledge/rhythm.md": ["Repetition, pattern, and rhythm in a layout.", "Read this note when rhythm is the problem."],
  "knowledge/shadow-theory.webp": ["Sphere labeled highlight, direct light, halftone, reflected light, shadow, core shadow, cast shadow.", "Read knowledge/light.md first."],
  "knowledge/space.md": ["Negative space, section joins, and ending the page at the footer.", "Read this note when space or page ending is the problem."],
  "knowledge/visual-rhythm.png": ["Repetition is identical repeats, pattern is a regular combination, rhythm is repeated elements with variation.", "Read knowledge/rhythm.md first."],
};
for (const [rel, [look, use]] of Object.entries(knowledge)) {
  looks[rel] = L(look, use, "Do not treat a diagram as a page layout to copy.", "knowledge", "USE");
}

const missing = [];
function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}
for (const folder of ["inspiration", "textures", "knowledge"]) {
  for (const file of walk(path.join(root, folder))) {
    const ext = path.extname(file).toLowerCase();
    if (folder !== "knowledge" && ![".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico"].includes(ext)) continue;
    const rel = path.relative(root, file).split(path.sep).join("/");
    if (!looks[rel]) missing.push(rel);
  }
}
if (missing.length) {
  throw new Error(`looks.json missing ${missing.length} files: ${missing.join(", ")}`);
}

fs.writeFileSync(out, JSON.stringify(looks));
console.log(JSON.stringify({ looks: Object.keys(looks).length, out: "catalog/looks.json" }));
