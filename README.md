# skswirecraft

SKS Wirecraft India Private Limited web showcase built with React, TypeScript, Vite, Tailwind CSS, GSAP, Lenis, and Three.js.

## Features
- Interactive 3D Hero Globe centered on Bengaluru HQ with global OEM arcs
- Real-time 3D Robotic Arm (`industrial-robot-arm.fbx`) & Conveyor Belt (`belt-assembly-line.glb`, indexed mesh optimized from STL) with CC0 PBR props (`circuit_board`, `utility_box_01`, `industrial_pastic_container`) feeding directly into a sealed 40ft corrugated white ISO shipping container matched to the cargo ship bay
- GPU-accelerated Ocean Wake simulation, horizontal plane clip-path transition, ecosystem grid, cursor-follow insights, FAQ accordion, and interactive particle wordmark footer
- Inner pages for Services, Industries, About, Insights, Products, Contact, and Checkout

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## GitHub Pages Deployment
Automatically deployed via `.github/workflows/deploy.yml` on push to `main`:
- Live URL: `https://idkshetty.github.io/skswirecraft/`
- Enable **Settings → Pages → Build and deployment → Source: GitHub Actions** in the repository settings.
