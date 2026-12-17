# Harold Darku | Engineering study tools

A small personal website for revising circuits, mechanics and number systems. Each tool shows how the inputs lead to an answer.

## Open the website

Open `index.html` in a modern browser. The pages use relative links and local assets. They work without installing a package or running a build.

## Take a one-minute tour

1. Open **Study tools**. With 12 V and 24 Ω, Ohm’s law gives 0.5 A. Change the resistance to 6 Ω and watch the current rise to 2 A. Set it to 0 Ω to see the division-by-zero check.
2. Open **Force vectors**. For a 200 N force at 60° from the horizontal, the horizontal component is 100 N and the vertical component is about 173.21 N. Switch the reference to the vertical. The components swap because the angle now starts at the other axis.
3. Open **Base converter**. Decimal 42 is binary 00101010 and hexadecimal 2A. Turn on the bit worth 128. The decimal value increases to 170. Enter 256 to test the upper limit.
4. Switch to the dark theme, then open **About me**. Expand **Check your answer** to see the worked mechanics question.

## How the code fits together

| File | Purpose |
| --- | --- |
| `index.html` | Introduction and direct links to the three tools |
| `tools.html` | Labelled forms, result areas and inline SVG diagrams |
| `about.html` | Personal introduction and a worked example |
| `style.css` | Shared styles, colours, CSS Grid, Flexbox and mobile layouts |
| `main.js` | Mobile navigation, keyboard controls and a saved colour theme |
| `calculators.js` | Tool selection, input validation, calculations, diagrams and bit buttons |
| `assets/` | Local artwork, fonts and font licences |

## How the calculations work

- **Circuits.** The site rearranges V = I × R to find the selected quantity. It uses non-negative magnitudes for a single ideal resistor and checks for zero before dividing.
- **Mechanics.** Angles are entered in degrees. The code converts them to radians for JavaScript trigonometry. For the horizontal reference, x = F cos θ and y = F sin θ. For the clockwise vertical reference, x = F sin θ and y = F cos θ. Negative components point left or down. The diagram uses a fixed arrow length to show direction. The values show the actual force.
- **Computing.** The converter checks the digits against the selected base before parsing them. A byte holds eight bits, so the valid range is 0 to 255. Each bit button switches one power of two on or off.

## Design and privacy

Each page has a header, navigation, main content and footer. The menu collapses on smaller screens. Each image has alternative text, with empty alternatives for decorative icons beside a text label. All calculations run in the browser. Only the theme preference is saved, where browser storage is available.

The project uses plain HTML, CSS and JavaScript. The retro computer illustration was generated with OpenAI image generation. DM Sans and Space Grotesk are included under the SIL Open Font License. The licence notices are in `assets/`.
