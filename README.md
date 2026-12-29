# 3D VIEWER

A premium, responsive 3D product showroom built with React, Vite, Three.js and React Three Fiber.

## Features
- Interactive 3D demo object with orbit controls
- Import local GLB and GLTF models
- Finish selector for the demo object
- Illustrative exploded-view toggle for the demo object
- Zoom controls and fullscreen viewer
- Responsive desktop and mobile layout

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Model import notes
GLB is recommended because it packages model assets into one file. A GLTF file that depends on separate texture or binary files may not load correctly when imported alone. Imported files are kept in the current browser session and are not uploaded to a server.

The exploded-view control is a visual demonstration for the built-in headphone model; imported models are not automatically decomposed.