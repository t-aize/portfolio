/**
 * The rainbow of a compact disc, worked out rather than drawn.
 *
 * The track of a CD is a spiral whose turns are 1.6 micrometres apart, two to four times the
 * length of a wave of light. Light that bounces off two neighbouring turns has not travelled the
 * same distance: for each angle, one colour comes back in step and shines, and the others cancel
 * out. For every point of the disc, the shader works out that difference from where the lamps and
 * the eye are, and adds up the colours that fit it a whole number of times.
 *
 * Because the track goes round, turning the disc changes nothing to its light: only moving the
 * lamp does. That is also how a real one behaves.
 *
 * After the model of Jos Stam (SIGGRAPH 1999; GPU Gems, chapter 8). The colour of a wavelength
 * is the fit of the spectrum by Alan Zucker.
 *
 * One WebGL context draws for every disc, into the 2D canvas of each. When there is none, the
 * colours of the stylesheet stay (`.shine`).
 */
export interface Lamp {
  /** From the middle of the disc, in radii, with y going up. */
  readonly x: number
  readonly y: number
}

const VERTEX = `#version 300 es
in vec2 corner;
out vec2 at;
void main() {
  at = corner;
  gl_Position = vec4(corner, 0.0, 1.0);
}`

export const DISC_SHADER = `#version 300 es
precision highp float;
in vec2 at;
out vec4 colour;
uniform vec2 lamp;
uniform float edge;

const float PITCH = 1600.0;

vec3 bump(vec3 x, vec3 floor_) {
  return clamp(1.0 - x * x - floor_, 0.0, 1.0);
}

vec3 spectrum(float wavelength) {
  float x = (wavelength - 400.0) / 300.0;
  if (x < 0.0 || x > 1.0) return vec3(0.0);
  return bump(vec3(3.54585104, 2.93225262, 2.41593945) * (x - vec3(0.69549072, 0.49228336, 0.27699880)),
              vec3(0.02312639, 0.15225084, 0.52607955))
       + bump(vec3(3.90307140, 3.21182957, 3.96587128) * (x - vec3(0.11748627, 0.86755042, 0.66077860)),
              vec3(0.84897130, 0.88445281, 0.73949448));
}

vec3 rainbow(vec3 light, vec3 eye, vec2 across, vec2 along) {
  vec2 sum = light.xy + eye.xy;
  float path = abs(dot(sum, across)) * PITCH;
  vec3 total = vec3(0.0);
  for (int order = 1; order <= 6; order++) total += spectrum(path / float(order)) / sqrt(float(order));
  float aside = dot(sum, along);
  return total * (0.24 + 1.15 * exp(-aside * aside * 16.0));
}

void main() {
  float r = length(at);
  vec2 across = at / max(r, 0.001);
  vec2 along = vec2(-across.y, across.x);
  vec3 point = vec3(at, 0.0);
  vec3 eye = normalize(vec3(0.0, 0.0, 3.6) - point);
  vec3 first = normalize(vec3(lamp, 1.5) - point);
  vec3 second = normalize(vec3(-lamp.y * 0.8 - 0.9, lamp.x * 0.6 + 1.2, 2.4) - point);

  // The parts of a disc, in shares of its radius of 60 mm.
  float data = smoothstep(0.405, 0.42, r) * (1.0 - smoothstep(0.962, 0.972, r));
  float mirror = smoothstep(0.335, 0.342, r);

  float gleam = 0.5 + 0.5 * dot(normalize(first.xy + vec2(0.0001)), across);
  vec3 silver = vec3(0.60, 0.61, 0.645) + 0.24 * pow(gleam, 3.0);
  vec3 plastic = vec3(0.82, 0.84, 0.88) + 0.12 * gleam;
  vec3 light = rainbow(first, eye, across, along) + 0.6 * rainbow(second, eye, across, along);
  vec3 shown = mix(plastic, silver, mirror) + data * (light * 0.62 - 0.10);

  // The rings pressed in the plastic, and the rim.
  float rings = 0.0;
  rings += 1.0 - smoothstep(0.0, edge * 1.4, abs(r - 0.29));
  rings += 1.0 - smoothstep(0.0, edge * 1.4, abs(r - 0.338));
  rings += 1.0 - smoothstep(0.0, edge * 1.6, abs(r - 0.412));
  rings += 1.0 - smoothstep(0.0, edge * 2.0, abs(r - 0.985));
  shown -= 0.16 * rings;

  // Filmic shoulder, so that bright colours do not turn into flat white.
  shown = shown / (1.0 + max(shown - 0.72, 0.0) * 0.75);

  float alpha = mix(0.5, 1.0, mirror);
  alpha *= smoothstep(0.125 - edge, 0.125 + edge, r) * (1.0 - smoothstep(1.0 - edge * 2.0, 1.0, r));
  colour = vec4(clamp(shown, 0.0, 1.0) * alpha, alpha);
}`

interface Renderer {
  readonly canvas: HTMLCanvasElement
  readonly draw: (size: number, lamp: Lamp) => void
}

function createRenderer(): Renderer | undefined {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true })
  if (gl === null) return undefined

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, DISC_SHADER],
  ] as const) {
    const shader = gl.createShader(type)
    if (shader === null) return undefined
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) return undefined

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  const lampAt = gl.getUniformLocation(program, 'lamp')
  const edgeAt = gl.getUniformLocation(program, 'edge')

  return {
    canvas,
    draw: (size, lamp) => {
      if (canvas.width !== size) {
        canvas.width = size
        canvas.height = size
        gl.viewport(0, 0, size, size)
      }
      gl.uniform2f(lampAt, lamp.x, lamp.y)
      gl.uniform1f(edgeAt, 2 / size)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

/** Not asked yet, or asked: `null` when this browser cannot. */
let shared: Renderer | null | undefined

/** Lights a disc. Returns whether it could: if not, the stylesheet has its own colours. */
export function lightDisc(target: HTMLCanvasElement, lamp: Lamp): boolean {
  shared ??= createRenderer() ?? null
  const context = target.getContext('2d')
  if (shared === null || context === null) return false
  shared.draw(target.width, lamp)
  context.clearRect(0, 0, target.width, target.height)
  context.drawImage(shared.canvas, 0, 0)
  return true
}
