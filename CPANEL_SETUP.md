# Zero Simulation Environment — cPanel Node.js Hosting

This package contains the Zero Simulation Environment (ZSE) MVP with a branded landing page, two interactive clinical laboratory scenarios, and a post-simulation performance dashboard.

## What is included

- React + Vite frontend with the Zero logo in `client/public/zero-1.png`.
- Clinical specimen-processing scenario: `ZSE_IntroLab`.
- Centrifuge-balancing scenario: `ZSE_CentrifugeLab`.
- Task engine, event bus, HUD, interaction layer, and performance summary dashboard.
- A production build in `dist/` so the app can be started immediately after dependency installation.

## Recommended cPanel setup

### 1. Create the Node.js application

In cPanel, open **Application Manager** or **Setup Node.js App** and create an application with:

| Setting | Value |
|---|---|
| Node.js version | Node.js 20 or newer |
| Application mode | Production |
| Application root | The directory where this ZIP is extracted, for example `zse` |
| Application URL | Your chosen domain or subdomain |
| Application startup file | `dist/index.js` |
| Application entry point | `dist/index.js` |

If cPanel asks for an application port, leave it assigned by cPanel. The server reads the port from `process.env.PORT`.

### 2. Upload and extract the ZIP

Upload `zse-cpanel-package.zip` through **File Manager**, extract it into the application root, and confirm that the root contains:

```text
package.json
CPANEL_SETUP.md
dist/index.js
dist/public/index.html
client/public/zero-1.png
```

Do not place the contents inside an extra nested directory unless the Application Root is updated to match it.

### 3. Install runtime dependencies

Use cPanel Terminal or SSH:

```bash
cd ~/zse
npm install --omit=dev
```

The updated package removes the incompatible `@builder.io/vite-plugin-jsx-loc` development plugin. That plugin required Vite 4/5 while the project uses Vite 7, which caused the `ERESOLVE` error under Node 24/npm.

The included `dist/` build means a production install is sufficient to start the packaged application. The corrected `package.json` keeps only Express in `dependencies`; all frontend/build tooling is in `devDependencies`, so cPanel does not need to install Vite, React, or the development toolchain.

If you are updating an older upload that still contains the previous package metadata, replace the package files with the new package or run:

```bash
rm -rf node_modules package-lock.json
npm install --omit=dev
```

Do **not** use `--force` or `--legacy-peer-deps` as the normal fix; the dependency conflict has been removed at source. If cPanel has cached an old upload, confirm that `package.json` no longer contains `@builder.io/vite-plugin-jsx-loc` before installing.

If you want to rebuild after changing source files, use the development install instead:

```bash
npm install --include=dev
npm run check
npm run build
```

### 4. Configure environment variables

Set the following in the cPanel Node.js application configuration:

```text
NODE_ENV=production
```

Do not set a fixed `PORT` unless cPanel specifically instructs you to. The application automatically uses the port supplied by cPanel.

The current MVP runs without an external backend or WebSocket endpoint. When Atina is connected later, add the WebSocket URL through the embedding configuration rather than hard-coding credentials into the frontend.

### 5. Start or restart the application

In cPanel, click **Restart Application**. If using SSH, the equivalent application command is:

```bash
NODE_ENV=production node dist/index.js
```

The `package.json` `start` script already maps to this command:

```bash
npm start
```

### 6. Point the domain or subdomain to the app

Attach the desired domain or subdomain to the Node.js application in cPanel. Do not use a separate Apache document root for the React files; the Express server serves `dist/public` and handles the client-side fallback route.

### 7. Verify the deployment

Open the application URL and confirm:

1. The Zero logo appears in the header.
2. The landing page CTA enters Module 01.
3. The scenario chooser opens Module 02 — Balance the centrifuge.
4. The HUD displays the current task and progress.
5. Completing the four steps opens the performance dashboard.
6. Refreshing the page resets the demo session.

## Updating the hosted application

1. Create a new ZIP from the project package.
2. Back up the existing application directory.
3. Upload and extract the new source/build package.
4. Run `npm install --omit=dev` if dependencies changed.
5. Restart the Node.js application in cPanel.

For source-driven deployments, build before uploading:

```bash
npm install --include=dev
npm run check
npm run build
```

## Important production notes

This MVP is designed for demonstrations and controlled learning pilots. Before public scale-up, connect a server-side persistence layer for learner records, add authentication and authorization, configure HTTPS WebSocket support for Atina, enable structured telemetry, and replace in-memory session metrics with a durable analytics store. Never send patient-identifiable information into the demo environment.

## Troubleshooting

- **`ERESOLVE` mentions `@builder.io/vite-plugin-jsx-loc`:** you are using an older package. Upload the corrected ZIP, or remove `node_modules` and `package-lock.json`, confirm that package name is absent from `package.json`, then rerun `npm install --omit=dev`.
- **Application will not start:** verify that `dist/index.js` exists and that `npm install --omit=dev` completed successfully.
- **Blank page:** confirm that `dist/public/index.html` exists and that the application root is correct.
- **Logo missing:** confirm `dist/public/zero-1.png` exists after the build; Vite copies `client/public` assets into `dist/public`.
- **Port error:** remove any manually assigned `PORT` and let cPanel provide it.
- **Old version still showing:** restart the Node.js application and clear browser/CDN cache.
