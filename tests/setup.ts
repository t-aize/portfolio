/**
 * Preloaded by `bun test` (see bunfig.toml), after happydom.ts: Testing Library matchers and cleanup.
 *
 * Every test also starts from a browser that remembers nothing: the storages are emptied.
 */
import { afterEach, expect } from 'bun:test'

import * as matchers from '@testing-library/jest-dom/matchers'
import { cleanup } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'

expect.extend(matchers)

// Animations end at once: a test looks at what changes, not at how it moves.
MotionGlobalConfig.skipAnimations = true

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
})
