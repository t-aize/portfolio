/**
 * Preloaded by `bun test` (see bunfig.toml), after happydom.ts: Testing Library matchers and cleanup.
 *
 * Every test also starts from a browser that remembers nothing: the storages are emptied and
 * the site's own memory (`features/discoveries/memory.ts`) forgets its cached copy. Without
 * this, a record opened in one test would stamp the card of the next.
 */
import { afterEach, expect } from 'bun:test'

import * as matchers from '@testing-library/jest-dom/matchers'
import { cleanup } from '@testing-library/react'

import { forgetMemory } from '#/features/discoveries/memory'

expect.extend(matchers)

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  forgetMemory()
  delete document.documentElement.dataset['wear']
})
