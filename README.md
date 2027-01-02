# Remixxx UI

[Explore the components](https://ui.remi.xxx/) · [Example gallery](https://ui.remi.xxx/examples.html) · [API index](API.md) · [Component guide](site/ui/lib/README.md)

Build desktop-style web interfaces in plain JavaScript or React 19. Remixxx UI gives frontend developers and design-system teams matching controls, CSS tokens and TypeScript declarations. Try a segmented control, a searchable menu or a virtual list in the explorer, then bring the parts you need into your project.

The DOM components run in the browser with no runtime dependencies. Your app owns the data, event handlers and permissions. You can use the library without a Remixxx account, backend or CDN. The Remixxx app for the Mac is built with it: every part of its interface comes from this package.

## Use Remixxx UI with any coding agent

Copy this prompt into the agent working in your project.

```text
Integrate Remixxx UI into the project open in this workspace. Read its instructions and inspect its stack, package manager, styles and tests first. Use https://github.com/serebano/remixxx-ui as the canonical source and https://ui.remi.xxx/ for the live examples. Inspect the actual Quick Start, site/ui/lib/package.json version, exports, peer dependencies and component types at the same revision. If offline, use a verified local checkout or archive and its bundled docs. If none is available, explain which files are missing and stop before guessing APIs or changing dependencies.
Use the existing stack and package manager. Start with the interface I requested, or one small, representative existing control if I did not specify a screen. Reuse the library's components and CSS tokens, scope them with rx2, and preserve existing behavior, accessible names, keyboard operation, focus, responsive layout and light and dark themes. Use DOM modules for plain JavaScript or the supported React entry when compatible. Install from the documented local package or use the documented browser files. Do not assume an npm registry release or add a remote runtime dependency. Keep unrelated code intact.
Run the project's build and relevant tests. Check keyboard access and both themes when possible. Summarize the version and source used, files changed, test results, limitations and how I can try the result.
```

## Quick Start

Install the package in an existing project.

<!-- install:begin -->
```sh
npm install @remixxx/ui
```

With pnpm, yarn or bun:

```sh
pnpm add @remixxx/ui
yarn add @remixxx/ui
bun add @remixxx/ui
```

For offline use, the archive of this version is [remixxx-ui-2.160.0.tgz](https://ui.remi.xxx/remixxx-ui-2.160.0.tgz).
<!-- install:end -->

For plain HTML without a build tool, serve the [example](examples/index.html) from this checkout. An import map resolves the package name to the local files.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the example](http://127.0.0.1:8080/examples/) or [the local explorer](http://127.0.0.1:8080/site/ui/). Stop the server with Ctrl+C. To use the example elsewhere, point the stylesheet link and the import map at `https://ui.remi.xxx/lib/`.

### Use the package in an existing project

To build the package yourself, run `npm pack ./site/ui/lib` at the root of a checkout and install the file it prints.

With a bundler, import the CSS once and mount a control inside an `rx2` container. This JavaScript expects a `<main>` element on the page.

```js
import '@remixxx/ui/ui.css'
import { button } from '@remixxx/ui'

const main = document.querySelector('main')
main.classList.add('rx2')
const status = document.createElement('output')
main.append(button('Continue', {
  tone: 'primary',
  onPress: () => { status.textContent = 'Ready' }
}), status)
```

### React 19

Use the optional React entry in a React 19 project. Render this component in your existing app.

```tsx
import { useState } from 'react'
import '@remixxx/ui/ui.css'
import { Button } from '@remixxx/ui/react'

export default function Example() {
  const [ready, setReady] = useState(false)
  return <main className="rx2">
    <Button tone="primary" onClick={() => setReady(true)}>Continue</Button>
    <output>{ready ? 'Ready' : ''}</output>
  </main>
}
```

## Choose an entry

| Need | Import |
| --- | --- |
| DOM factories | `@remixxx/ui` or `@remixxx/ui/components` |
| A single control | `@remixxx/ui/segment-bar` |
| React components | `@remixxx/ui/react` |
| Complete stylesheet | `@remixxx/ui/ui.css` |
| Design tokens | `@remixxx/ui/tokens.css` |

See the [export list](API.md) for per-component styles and declarations. The [guide](site/ui/lib/README.md) covers controlled state, events, keyboard behavior and composition. The [changelog](site/ui/lib/releases.js) records the library's own versions and builds.

## Accessibility and browser support

Use meaningful labels, keep a visible focus indicator and return focus when a dialog closes. Test the complete flow with the keyboard. In the [segment bar](site/ui/lib/segment-bar.d.ts), Tab enters the selected item and the arrow keys change the selection. The host updates the selected value.

Target modern browsers with native ES modules, CSS custom properties and cascade layers. The explorer has been exercised in desktop Chromium. Verify the browser and assistive technology combinations your app supports, especially for virtualized content, touch and right-to-left text.

## Develop and contribute

Use Node.js 24 or newer and npm. The development tools have their own lockfile.

```sh
npm ci --prefix site/ui-checks --ignore-scripts
npm test
npm run build
```

The build creates a static explorer in `dist/`. See [Contributing](CONTRIBUTING.md) for targeted checks and release rules. Include a focused regression test in each pull request and explain any keyboard or styling changes.

## Documentation and publication

Read [AGENTS.md](AGENTS.md) for integration guidance. The hosted site provides a [short index](https://ui.remi.xxx/llms.txt) and [full documentation](https://ui.remi.xxx/llms-full.txt) in plain text. A release is a pull request with a new version: the [Pages workflow](.github/workflows/pages.yml) runs the checks on it, and after the merge to `main` it runs them again, publishes the site to [ui.remi.xxx](https://ui.remi.xxx/) and then the same package to the [npm registry](https://www.npmjs.com/package/@remixxx/ui) by trusted publishing, and compares the two. Each version lists what changed in the [changelog](https://ui.remi.xxx/#changelog), which [latest.json](https://ui.remi.xxx/latest.json) also gives to programs. Compare the [deployment record](https://ui.remi.xxx/provenance.json) with the [file manifest](https://ui.remi.xxx/manifest.json) to identify the deployed commit and its file hashes.

## License

Original library code is available under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY.md) for external dependencies and attribution.
