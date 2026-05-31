# Lichtkunst ICRC-7 Gallery

**Aesthetic:** Galerie-grade dark NFT gallery for light artist Istvan Seidel, amber/gold light art palette, mysterious and refined.

## Palette (OKLCH)

| Token | L C H | Purpose |
|---|---|---|
| background | 0.1 0.005 285 | Near-black, minimal visual noise |
| foreground | 0.93 0.012 70 | Warm parchment for text |
| card | 0.14 0.008 285 | Panel elevation, subtle lift |
| accent | 0.72 0.14 68 | Molten amber — light art signature |
| border | 0.22 0.01 285 | Minimal, near-background |

## Typography

| Use | Font | Style |
|---|---|---|
| Title | Fraunces | weight 25, 0.06em letter-spacing |
| Body | Cabinet Grotesk | Regular, refined modern sans |
| Mono | Geist Mono | System/admin, code display |

## Structural Zones

| Zone | Treatment |
|---|---|
| Header | bg-background, border-b border-border, logo ultra-thin Fraunces |
| Banner | Full-width, persistent light-trails image, h-96 md:h-96, accent glow on hover |
| Content | bg-background, fade-up animation on load |
| NFT Cards | bg-card, amber glow-sm on hover, subtle lift (translateY -4px) |
| Footer | bg-muted/20, border-t, keyword-rich SEO text |

## Motion & Depth

- **Load:** fade-up stagger per section
- **Hover:** card lift, image scale 1.04, amber glow pulse
- **Grain:** 0.035 opacity overlay for gallery texture
- **Scrollbar:** accent color on hover

## Signature Detail

Amber glow system creates "light" visual metaphor — accent pulses subtly on interactive elements, reinforcing artist's light-art narrative.

## Constraints

- Only dark mode (light art lives in darkness)
- Max 3 accent colors (background, foreground, accent)
- Fraunces weight 25 ultra-thin display only
- No gradients; depth via layering and glow effects
