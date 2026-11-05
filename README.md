# Luxe Aura

Build Brief — Premium 3D Perfume E-Commerce Website

Build a premium, modern, highly immersive 3D perfume store website with a sophisticated luxury aesthetic.

The website should feel like a combination of a high-end fragrance house, luxury fashion brand, and interactive 3D experience. Avoid the look of a generic e-commerce template.

The overall visual language should be:

Luxury

Minimal

Sophisticated

Cinematic

Editorial

Elegant

Modern

Premium

Sensory

3D / immersive

Animation-heavy without becoming cluttered

The website must be fully responsive across desktop, tablet, and mobile.

1. BRAND COLOR SYSTEM

Use the following colors consistently throughout the entire application.

Primary Colors

PurposeColorAntique Gold — main brand#926F34Champagne Gold — primary accent/text#C19552Soft Gold — dark sections#B09E78Black#000000White#FFFFFFLight Gray#F7F7F7Borders#E6E6E6Hover borders#DEDEDEFaint overlay#00000008

Color Schemes

Implement the following reusable color schemes as CSS variables/classes:

scheme-1

Background: #FFFFFF

Primary text/accent: #C19552

Secondary gold: #926F34

scheme-2

Background: #FFFFFF

Text: #000000

Used for header, drawers, popovers and standard UI.

scheme-3

Background: #F7F7F7

Used for sold-out badges and subtle product states.

IMPORTANT: Remove the leftover Vessel blue color #000F9F. No blue should remain anywhere in the design.

scheme-4

Translucent gold overlay: #926F3491

scheme-5

Solid antique gold: #926F34

Used for hero areas, sale badges and important CTA elements.

scheme-6

Transparent backgrounds

White typography

Designed for text layered over photography/video.

scheme-7

Faint black overlay: #00000008

scheme-8 / dark luxury scheme

Background: #000000

Text/accent: #B09E78

Used for homepage feature sections, transparent header states, menus and immersive dark sections.

Do not introduce random colors. The visual identity should remain strictly within this palette, with grayscale variations where necessary.

2. TYPOGRAPHY

Use premium modern typography.

Recommended approach:

Headings

Use an elegant high-fashion serif such as:

Cormorant Garamond

Playfair Display

DM Serif Display

Body / UI

Use a clean modern sans-serif such as:

Inter

Manrope

Helvetica Neue

Typography should create contrast between:

Editorial luxury serif + minimal modern sans-serif.

Large headlines should have generous letter spacing and sophisticated typography.

Use uppercase typography sparingly for labels, navigation and product metadata.

Avoid oversized text that makes the site feel like a generic SaaS landing page.

3. GLOBAL DESIGN DIRECTION

Create a luxury editorial layout with generous whitespace.

Use:

Full-screen sections

Large cinematic imagery

Dark/light contrast

Gold micro-details

Thin borders

Large product photography

Floating product cards

Layered imagery

Glass/translucent overlays where appropriate

Subtle shadows

Smooth transitions

Parallax effects

Scroll-triggered animations

3D transforms

Magnetic buttons

Cursor interactions

The website should feel expensive and tactile.

Do not overuse rounded cards.

Prefer:

sharp or subtly rounded corners

thin borders

editorial grids

asymmetrical layouts

overlapping elements

large visual compositions

4. 3D EXPERIENCE

The website must have a strong 3D identity.

Where technically practical, implement:

Interactive 3D perfume bottle models

WebGL/Three.js or React Three Fiber

Slowly rotating perfume bottles

Mouse-controlled bottle rotation

Scroll-controlled 3D movement

Floating perfume bottles

Depth-of-field effects

Subtle particle effects

Reflections

Metallic gold surfaces

Glass/liquid material effects

Atmospheric lighting

Soft shadows

If actual 3D models are unavailable, create convincing 3D-style compositions using CSS transforms, layered imagery, gradients, shadows and animations.

Do NOT make the website dependent on external 3D assets that may break.

Create graceful fallbacks.

5. HEADER / NAVIGATION

Create a premium transparent header that overlays the hero.

Desktop:

Left:
Brand logo / perfume brand name

Center:

Shop

Collections

Best Sellers

About

Journal

Right:

Search

Account

Wishlist

Shopping Bag

The header should initially be transparent over the hero.

When the user scrolls:

smoothly transition to a white or black background depending on the section

add subtle backdrop blur

change text color automatically

add a thin bottom border

animate the transition smoothly

Navigation links should have elegant hover animations.

Example hover behavior:

gold underline grows from center outward

text shifts subtly

small opacity transition

6. HERO SECTION

Create a full-screen cinematic hero section.

The hero should immediately communicate:

Luxury fragrance + 3D + exclusivity.

Suggested composition:

Large perfume bottle positioned prominently in the center/right.

Bottle should:

slowly rotate

have realistic reflections

have subtle floating movement

cast a soft shadow

respond slightly to mouse movement

Background:

predominantly black / deep luxury environment

subtle gold lighting

atmospheric particles

soft gradients

cinematic glow

Hero typography:

Small eyebrow:
THE ART OF FRAGRANCE

Large headline:

A SCENT
THAT BECOMES
AN IDENTITY.

CTA:
EXPLORE COLLECTION

Secondary CTA:
DISCOVER THE STORY

Use #926F34 / #C19552 for important gold details.

Add a subtle scroll indicator at the bottom.

7. HERO ANIMATION

On page load:

Background fades in.

Logo/header appears.

Hero typography reveals line-by-line.

Perfume bottle scales from approximately 0.8 → 1.

Bottle rotates slowly.

Gold lighting gradually appears.

CTA buttons fade upward.

Use staggered animation timing.

Do not animate everything simultaneously.

The result should feel cinematic and intentional.

8. FEATURED COLLECTION

Create a section introducing the main perfume collection.

Section style:
White background with gold typography.

Headline:

THE SIGNATURE COLLECTION

Create an editorial product layout rather than a basic product grid.

Products should appear at different vertical positions.

Example:

Product 1 — large feature bottle
Product 2 — smaller floating bottle
Product 3 — large feature bottle

Add subtle connecting typography and fragrance notes.

Each product should have:

Product image / 3D bottle

Name

Fragrance family

Short description

Price

CTA

Hover interaction:

When hovering over a perfume:

bottle moves forward

scale increases slightly

shadow becomes stronger

background subtly changes

product information slides/fades in

gold accent appears

9. PRODUCT EXPLORER

Create an immersive horizontal/scroll-based product exploration section.

Instead of a standard grid, allow users to visually explore perfumes.

Possible interaction:

As the user scrolls vertically:

product cards move horizontally

perfume bottles rotate

fragrance notes appear

backgrounds transition between light and dark

product information changes dynamically

Use smooth scrolling.

Add subtle progress indicator:

01 / 06

10. FRAGRANCE STORY SECTION

Create a dark immersive section using:

Background:
#000000

Accent:
#B09E78

Headline:

MORE THAN A FRAGRANCE.
A MEMORY IN MOTION.

Use cinematic imagery and/or an animated 3D bottle.

Add fragrance storytelling:

Top Notes
Heart Notes
Base Notes

Animate each note as the user scrolls.

Example:

TOP NOTES
Bergamot · Saffron · Pink Pepper

HEART
Iris · Rose · Jasmine

BASE
Oud · Amber · Vanilla · Musk

The exact fragrance notes can be placeholder content.

11. INTERACTIVE FRAGRANCE NOTES

Create an interactive visual representation of fragrance composition.

Display a perfume bottle in the center.

Around it, create floating fragrance notes.

Example:

BERGAMOT
SAFFRON
IRIS
ROSE
OUD
AMBER
MUSK

When hovering a note:

note moves toward the bottle

gold glow appears

connecting line appears

description fades in

surrounding elements become slightly blurred

This should feel like an interactive fragrance laboratory.

12. BEST SELLERS

Create a premium best-sellers section.

Heading:

MOST WANTED

Use a refined 3-column desktop layout.

Product cards should NOT look like standard e-commerce cards.

Use large imagery with minimal information.

On hover:

product image transforms

secondary image appears

product bottle rotates or shifts

CTA appears

gold border/glow appears

price transitions into view

Include:

Product name

Category

Price

Add to bag

13. PRODUCT DETAIL PAGE

Build a highly immersive product detail page.

Layout:

Left:
Large interactive 3D perfume bottle.

Right:

Product name

Fragrance category

Price

Description

Fragrance notes

Size selector

Quantity

Add to Bag

Wishlist

Add expandable sections:

THE STORY

OLFACTIVE NOTES

INGREDIENTS

HOW TO WEAR

SHIPPING & RETURNS

The 3D bottle should respond to cursor movement.

Allow users to rotate the bottle.

Add subtle gold lighting behind the bottle.

14. SHOPPING CART

Create a luxury side drawer cart.

When the user adds an item:

cart drawer slides in

product image animates into the cart

subtle gold confirmation animation

cart count updates

Cart should include:

Product

Size

Quantity controls

Price

Remove

Subtotal

Checkout button

Use minimal design.

15. SEARCH EXPERIENCE

Create an elegant fullscreen search overlay.

When search is clicked:

page darkens

search panel expands

large search input appears

recommended searches appear

products dynamically filter as the user types

Example:

Search fragrances

Popular:

Oud

Rose

Amber

Vanilla

Woody

Use smooth fade and slide animations.

16. ABOUT / BRAND STORY

Create an editorial luxury section explaining the perfume house.

Use large typography and cinematic imagery.

Headline:

CRAFTED FOR THOSE
WHO LEAVE AN IMPRESSION.

Use:

large images

overlapping text

parallax

gold typography

subtle film-grain texture

Include a short brand story and CTA:

DISCOVER OUR STORY

17. JOURNAL / EDITORIAL

Create a fragrance journal section.

Cards could include:

The Art of Oud

How to Choose Your Signature Scent

Understanding Fragrance Notes

The History of Perfume

Behind the Bottle

Use editorial photography.

Cards should animate on hover.

18. NEWSLETTER SECTION

Create a minimal black section.

Headline:

ENTER THE WORLD OF
SIGNATURE SCENTS.

Text:

Subscribe for exclusive launches, private collections and fragrance stories.

Email input:
Your email address

Button:
JOIN THE HOUSE

Use gold accents.

19. FOOTER

Luxury minimal footer.

Include:

SHOP

All Fragrances
Best Sellers
New Arrivals
Collections

ABOUT

Our Story
Journal
Contact

CUSTOMER CARE

Shipping
Returns
FAQ
Privacy

SOCIAL

Instagram
TikTok
Pinterest

Large brand logo/name at bottom.

Add subtle gold divider lines.

20. ANIMATION SYSTEM

Animations are a major part of this website.

Use Framer Motion / GSAP / CSS animations where appropriate.

Animations should include:

Scroll animations

Fade in

Fade up

Scale

Parallax

Horizontal movement

Text reveal

Image reveal

Mask transitions

Hover animations

Scale

3D tilt

Image transformation

Gold border

Magnetic buttons

Cursor interaction

Product rotation

Page transitions

Use elegant crossfade / slide transitions.

Micro-interactions

Buttons should feel tactile.

For example:

Default:
EXPLORE

Hover:

background becomes antique gold

text becomes white

arrow moves slightly right

21. CUSTOM CURSOR

On desktop, implement a subtle custom cursor.

Normal:
Small circular cursor.

When hovering a product:

cursor expands

displays VIEW

When hovering CTA:

cursor expands

gold accent appears

Do not use a distracting oversized cursor.

Disable or simplify custom cursor on mobile/tablet.

22. PERFORMANCE

Despite the heavy visual design, the website must remain performant.

Requirements:

Lazy-load images

Lazy-load 3D assets

Optimize image sizes

Use WebP/AVIF where possible

Avoid unnecessary animation loops

Use GPU-friendly transforms

Respect prefers-reduced-motion

Avoid blocking the initial page load

Ensure mobile performance remains good

3D effects should gracefully degrade on low-powered devices.

23. RESPONSIVE DESIGN

Desktop

Use the full immersive 3D experience.

Tablet

Reduce 3D complexity while maintaining the visual identity.

Mobile

Prioritize:

typography

product imagery

smooth transitions

touch interactions

performance

Do not simply shrink the desktop design.

Create intentional mobile compositions.

Mobile navigation should become a full-screen luxury menu.

24. E-COMMERCE FUNCTIONALITY

Implement functional storefront behavior.

Include:

Product catalog

Product categories

Product detail pages

Search

Filtering

Sorting

Add to cart

Quantity management

Cart drawer

Wishlist

Checkout flow

Product variants/sizes

Sale badges

Sold-out states

Use realistic placeholder perfume products initially.

Example products:

NOIR OUD
Eau de Parfum · 100ml

AMBER ÉLITE
Eau de Parfum · 75ml

ROSE VELVET
Eau de Parfum · 100ml

SAFFRON NOIR
Eau de Parfum · 50ml

Use placeholder imagery if actual product photography is not available, but structure the system so real product/3D assets can easily be added later.

25. DESIGN DETAILS

Use subtle luxury details throughout the site:

Hairline borders

Gold rules

Small uppercase labels

Generous whitespace

Soft shadows

Glass effects

Subtle grain/noise

Cinematic gradients

Metallic highlights

Large editorial typography

Asymmetric layouts

Layered compositions

Avoid:

Generic gradients

Neon colors

Excessive rounded cards

Generic SaaS layouts

Excessive glassmorphism

Blue colors

Cartoonish 3D

Excessive drop shadows

Cheap-looking animations

The final result should resemble a luxury fragrance campaign transformed into an interactive website.

26. TECHNICAL ARCHITECTURE

Use a clean modern frontend architecture.

Preferred stack:

React

TypeScript

Tailwind CSS

Framer Motion and/or GSAP

Three.js / React Three Fiber for 3D

Component-based architecture

Reusable design tokens

CSS variables for brand colors

Create reusable components such as:

Header
Hero3D
ProductCard
ProductExplorer
FragranceNotes
Product3DViewer
CartDrawer
SearchOverlay
Newsletter
Footer

Keep the code modular and maintainable.

27. IMPORTANT COLOR CLEANUP

There is an existing leftover color:

#000F9F

This is the old Vessel blue.

Remove it completely from the website.

Search the entire codebase for this color and replace every occurrence with the appropriate luxury palette color.

There should be zero blue branding anywhere.

28. FINAL EXPERIENCE GOAL

The finished website should feel like:

A luxury perfume campaign + premium fashion website + interactive 3D experience + sophisticated e-commerce store.

The first 5 seconds should immediately communicate:

EXPENSIVE.
EXCLUSIVE.
MODERN.
IMMERSIVE.
PERFUMERY.

Prioritize visual storytelling and product presentation over simply fitting as many UI elements as possible onto the page.

Every animation should have a purpose.

Every interaction should feel smooth and premium.

Every section should transition naturally into the next.

Do not create a generic template.

Create a distinctive luxury perfume brand experience.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5496133d-669f-4081-af1b-32b39af5000f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
#   v a r o t y - f r o n t e n d  
 