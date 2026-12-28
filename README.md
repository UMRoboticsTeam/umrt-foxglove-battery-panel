# Custom Battery Panel

A self-contained custom panel extension for [Foxglove](https://foxglove.dev) that displays real-time robot battery telemetry. Built with TypeScript and the `@foxglove/extension` SDK, it automatically matches Foxglove's Light and Dark mode themes.

## Features

* **Real-Time Telemetry:** Visualizes battery percentage.
* **Automatic Theme Sync:** Adapts dynamically to Foxglove's active Light or Dark color scheme.
* **Zero-Config Org Rollout:** Packages into a single `.foxe` file that auto-installs across your entire Foxglove organization once published.

## Prerequisites

* Node.js 14 or newer
* Foxglove Desktop (or web access with a developer seat for local testing)
* [Foxglove CLI](https://foxglove.dev) (for publishing via terminal)

## Local Development

1. **Install dependencies** from the project root:
   ```sh
   npm install
   ```

2. **Build and install locally** into your Foxglove Desktop app:
   ```sh
   npm run local-install
   ```

3. **Launch or refresh Foxglove:** Open Foxglove Desktop (or press `Ctrl+R` / `Cmd+R` if already running). Select **Battery** from the panel menu to add it to your layout.

## Packaging

Before distributing, ensure `name`, `publisher`, and `description` are configured in `package.json`. The version should only be updated inside the `version` file

## Deploying to Your Organization

Publishing to your organization registry automatically installs the panel for all team members and removes it if unpublished later *(requires an Admin role)*. This is automatically completed by automations.


