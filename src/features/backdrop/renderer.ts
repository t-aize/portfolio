/**
 * Draws the living background into a canvas with WebGL2.
 *
 * Why raw WebGL and no library: the scene is one triangle and one fragment shader. Everything a
 * library would add (scene graph, cameras, loaders) would go unused, and this module is loaded
 * on its own, after the page is interactive, so it costs the first render nothing.
 *
 * What keeps it smooth on a mid-range phone:
 * - the buffer is half the CSS resolution, with the pixel ratio capped (`bufferSize`);
 * - the loop does no allocation and no layout: it reads three numbers and sets four uniforms;
 * - it stops entirely while the tab is hidden, and for good if the GPU context is lost.
 *
 * It never throws: if WebGL2 is missing or the shader fails to compile, `startBackdrop` returns
 * `undefined` and the CSS background underneath simply stays.
 */
import { SIDE_CHANGE_EVENT } from '#/design/boot-script'
import { follow } from '#/motion/follow'

import { bufferSize, parseHex, scrollProgress } from './math'
import { FRAGMENT_SHADER, VERTEX_SHADER } from './shader'

/** Colour uniforms and the custom properties they mirror. */
const PALETTE = [
  ['u_paper', '--paper'],
  ['u_wash_a', '--wash-a'],
  ['u_wash_b', '--wash-b'],
  ['u_glow', '--wash-glow'],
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

function link(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
  if (vertex === null || fragment === null) return null

  const program = gl.createProgram()
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) === true ? program : null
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
    powerPreference: 'low-power',
  })
  if (gl === null) return undefined
  const program = link(gl)
  if (program === null) return undefined

  gl.useProgram(program)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const resolution = uniform('u_resolution')
  const time = uniform('u_time')
  const pointerUniform = uniform('u_pointer')
  const scrollUniform = uniform('u_scroll')
  const colours = PALETTE.map(([name, property]) => ({ location: uniform(name), property }))

  /** Reads the palette of the current side from the document. */
  const readPalette = () => {
    const styles = getComputedStyle(document.documentElement)
    for (const { location, property } of colours) {
      const rgb = parseHex(styles.getPropertyValue(property))
      if (rgb !== undefined) gl.uniform3f(location, rgb[0], rgb[1], rgb[2])
    }
  }

  const resize = () => {
    const width = bufferSize(canvas.clientWidth, devicePixelRatio)
    const height = bufferSize(canvas.clientHeight, devicePixelRatio)
    if (canvas.width === width && canvas.height === height) return
    canvas.width = width
    canvas.height = height
    gl.viewport(0, 0, width, height)
    gl.uniform2f(resolution, width, height)
    // Setting the size empties the canvas. Left empty until the next animation frame, the
    // compositor can show it for one frame: a flash of black, since the canvas is opaque.
    // Drawing at once, with the last values, closes that gap.
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // Pointer position in the shader's space: 0 to 1, origin at the bottom left. It starts in
  // the upper right, where the light of the cover comes from, until a pointer says otherwise.
  const target = { x: 0.78, y: 0.72 }
  const pointer = { ...target }
  // A mouse only. On a touch screen a pointer exists only while a finger is down, mostly to
  // scroll: the glow would jump to every touch and chase the page as it moves.
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    target.x = event.clientX / innerWidth
    target.y = 1 - event.clientY / innerHeight
  }

  let scroll = 0
  let frame = 0
  let previous = performance.now()

  const draw = (now: number) => {
    const elapsed = Math.min(now - previous, 100)
    previous = now

    pointer.x = follow(pointer.x, target.x, elapsed, POINTER_HALF_LIFE_MS)
    pointer.y = follow(pointer.y, target.y, elapsed, POINTER_HALF_LIFE_MS)
    const root = document.documentElement
    scroll = follow(
      scroll,
      scrollProgress(root.scrollTop, root.scrollHeight, innerHeight),
      elapsed,
      SCROLL_HALF_LIFE_MS,
    )

    gl.uniform1f(time, now / 1000)
    gl.uniform2f(pointerUniform, pointer.x, pointer.y)
    gl.uniform1f(scrollUniform, scroll)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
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
    else play()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener(SIDE_CHANGE_EVENT, readPalette)
  canvas.addEventListener('webglcontextlost', pause)

  readPalette()
  resize()
  play()

  return () => {
    pause()
    observer.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('visibilitychange', onVisibility)
    document.removeEventListener(SIDE_CHANGE_EVENT, readPalette)
    canvas.removeEventListener('webglcontextlost', pause)
    delete canvas.dataset['live']
  }
}
