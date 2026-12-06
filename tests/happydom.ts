/**
 * Preloaded first by `bun test` (see bunfig.toml): registers a browser-like DOM globally.
 * Kept separate so the DOM exists before Testing Library is imported in setup.ts.
 */
import { GlobalRegistrator } from '@happy-dom/global-registrator'

GlobalRegistrator.register()
