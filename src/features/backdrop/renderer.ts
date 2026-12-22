/**
 * Draws the living background into a canvas with WebGL2.
 *
 * Why raw WebGL and no library: the scene is one triangle and two fragment shaders. Everything a
 * library would add (scene graph, cameras, loaders) would go unused, and this module is loaded
 * on its own, after the page is interactive, so it costs the first render nothing.
 *
 * What keeps it smooth on a mid-range phone:
 * - the expensive shader draws into a small texture, a ninth of the CSS pixels (`fieldSize`), and
 *   the one that covers the screen only mixes five colours;
 * - the loop does no allocation in WebGL and no layout: it reads three numbers;
 * - it stops entirely while the tab is hidden.
 *
 * It never throws: if WebGL2 is missing or a shader fails to compile, `startBackdrop` returns
 * `undefined` and the CSS background underneath simply stays. If the system takes the graphics
 * context away, which phones do to a tab left in the background, the CSS background comes back
 * until the context does.
 */
import { SIDE_CHANGE_EVENT } from '#/design/boot-script'
import { follow } from '#/motion/follow'

import { bufferScale, bufferSize, fieldSize, parseHex, scrollProgress, wander } from './math'
import { FIELD_SHADER, PAPER_SHADER, VERTEX_SHADER } from './shader'

/** Colour uniforms and the custom properties they mirror. */
const PALETTE = [
  ['u_paper', '--paper'],
  ['u_wash_a', '--wash-a'],
  ['u_wash_b', '--wash-b'],
  ['u_glow', '--wash-glow'],
  ['u_ground', '--ground'],
] as const

/** The glow covers half of its distance to the pointer in this time. */
const POINTER_HALF_LIFE_MS = 180

/** The scroll position is smoothed too, so a wheel notch does not make the wash jump. */
const SCROLL_HALF_LIFE_MS = 240

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (shader === null) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) === true ? shader : null
}

function link(gl: WebGL2RenderingContext, source: string): WebGLProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, source)
  if (vertex === null || fragment === null) return null

  const program = gl.createProgram()
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) === true ? program : null
}

/** What a frame depends on. */
interface Moment {
  readonly seconds: number
  readonly pointer: { readonly x: number; readonly y: number }
  readonly scroll: number
}

interface Scene {
  readonly recolour: () => void
  readonly resize: () => void
  readonly draw: (moment: Moment) => void
}

/** Everything that lives in the graphics context. Built again when the context is given back. */
function createScene(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement): Scene | undefined {
  const field = link(gl, FIELD_SHADER)
  const paper = link(gl, PAPER_SHADER)
  if (field === null || paper === null) return undefined

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const target = gl.createFramebuffer()

  const inField = {
    resolution: gl.getUniformLocation(field, 'u_resolution'),
    time: gl.getUniformLocation(field, 'u_time'),
    pointer: gl.getUniformLocation(field, 'u_pointer'),
    scroll: gl.getUniformLocation(field, 'u_scroll'),
  }
  const inPaper = {
    resolution: gl.getUniformLocation(paper, 'u_resolution'),
    scale: gl.getUniformLocation(paper, 'u_scale'),
    melt: gl.getUniformLocation(paper, 'u_melt'),
    pointer: gl.getUniformLocation(paper, 'u_pointer'),
    scroll: gl.getUniformLocation(paper, 'u_scroll'),
  }
  const colours = PALETTE.map(([name, property]) => ({
    location: gl.getUniformLocation(paper, name),
    property,
  }))
  const size = { width: 0, height: 0 }

  return {
    /** Reads the palette of the current side, and where the wash ends, from the document. */
    recolour: () => {
      const styles = getComputedStyle(document.documentElement)
      gl.useProgram(paper)
      for (const { location, property } of colours) {
        const rgb = parseHex(styles.getPropertyValue(property))
        if (rgb !== undefined) gl.uniform3f(location, rgb[0], rgb[1], rgb[2])
      }
      gl.uniform1f(inPaper.melt, Number.parseFloat(styles.getPropertyValue('--melt')) || 0)
    },

    resize: () => {
      canvas.width = bufferSize(canvas.clientWidth, devicePixelRatio)
      canvas.height = bufferSize(canvas.clientHeight, devicePixelRatio)
      size.width = fieldSize(canvas.clientWidth)
      size.height = fieldSize(canvas.clientHeight)

      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        size.width,
        size.height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      )
      gl.bindFramebuffer(gl.FRAMEBUFFER, target)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
      gl.useProgram(field)
      gl.uniform2f(inField.resolution, size.width, size.height)
      gl.useProgram(paper)
      gl.uniform2f(inPaper.resolution, canvas.width, canvas.height)
      gl.uniform1f(inPaper.scale, bufferScale(devicePixelRatio))
    },

    draw: ({ seconds, pointer, scroll }) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target)
      gl.viewport(0, 0, size.width, size.height)
      gl.useProgram(field)
      gl.uniform1f(inField.time, seconds)
      gl.uniform2f(inField.pointer, pointer.x, pointer.y)
      gl.uniform1f(inField.scroll, scroll)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(paper)
      gl.uniform2f(inPaper.pointer, pointer.x, pointer.y)
      gl.uniform1f(inPaper.scroll, scroll)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

/**
 * Starts drawing into `canvas`.
 *
 * @returns A function that stops the loop and removes every listener, or `undefined` when the
 * background cannot run here.
 */
export function startBackdrop(canvas: HTMLCanvasElement): (() => void) | undefined {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'low-power',
  })
  if (gl === null) return undefined
  let scene = createScene(gl, canvas)
  if (scene === undefined) return undefined

  // Pointer position in the shader's space: 0 to 1, origin at the bottom left. The light walks
  // by itself until a mouse says otherwise.
  // A mouse only. On a touch screen a pointer exists only while a finger is down, mostly to
  // scroll: the glow would jump to every touch and chase the page as it moves.
  let mouse: { x: number; y: number } | undefined
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    mouse = { x: event.clientX / innerWidth, y: 1 - event.clientY / innerHeight }
  }

  let previous = performance.now()
  const pointer = { ...wander(previous / 1000) }
  let scroll = 0
  let frame = 0

  const drawNow = () => {
    scene?.draw({ seconds: previous / 1000, pointer, scroll })
  }

  const draw = (now: number) => {
    const elapsed = Math.min(now - previous, 100)
    previous = now

    const target = mouse ?? wander(now / 1000)
    pointer.x = follow(pointer.x, target.x, elapsed, POINTER_HALF_LIFE_MS)
    pointer.y = follow(pointer.y, target.y, elapsed, POINTER_HALF_LIFE_MS)
    const root = document.documentElement
    scroll = follow(
      scroll,
      scrollProgress(root.scrollTop, root.scrollHeight, innerHeight),
      elapsed,
      SCROLL_HALF_LIFE_MS,
    )

    drawNow()
    // Shown only once a frame exists: the canvas fades in over the CSS background.
    canvas.dataset['live'] = ''
    frame = requestAnimationFrame(draw)
  }

  const play = () => {
    cancelAnimationFrame(frame)
    previous = performance.now()
    frame = requestAnimationFrame(draw)
  }
  const pause = () => {
    cancelAnimationFrame(frame)
  }
  const onVisibility = () => {
    if (document.hidden) pause()
    else if (scene !== undefined) play()
  }

  const resize = () => {
    if (
      canvas.width === bufferSize(canvas.clientWidth, devicePixelRatio) &&
      canvas.height === bufferSize(canvas.clientHeight, devicePixelRatio)
    ) {
      return
    }
    scene?.resize()
    // Setting the size empties the canvas. Left empty until the next animation frame, the
    // compositor can show it for one frame: a flash of black, since the canvas is opaque.
    // Drawing at once, with the last values, closes that gap.
    drawNow()
  }

  const recolour = () => {
    scene?.recolour()
  }

  const onLost = (event: Event) => {
    // Without this, the browser never gives the context back.
    event.preventDefault()
    pause()
    scene = undefined
    delete canvas.dataset['live']
  }
  const onRestored = () => {
    scene = createScene(gl, canvas)
    if (scene === undefined) return
    scene.recolour()
    scene.resize()
    if (!document.hidden) play()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener(SIDE_CHANGE_EVENT, recolour)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  scene.recolour()
  scene.resize()
  play()

  return () => {
    pause()
    observer.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('visibilitychange', onVisibility)
    document.removeEventListener(SIDE_CHANGE_EVENT, recolour)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
    delete canvas.dataset['live']
  }
}
