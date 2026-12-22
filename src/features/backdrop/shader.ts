/**
 * The GLSL programs of the living background.
 *
 * The picture is a wash: paper tinted by two colours that drift like ink in water, or like the
 * bands of a sky reflected on a bay. It is built from value noise layered four times (fbm) and
 * bent by itself (domain warping), which gives slow, soft, never-repeating shapes.
 *
 * It is drawn in two passes:
 * - the field: how much of each tint there is. It is the expensive part and it is soft, so it
 *   goes into a small texture;
 * - the paper: the colours, the glow and the grain, at the full resolution of the screen. It
 *   costs almost nothing, and the grain stays as fine as paper on a phone.
 *
 * What moves it:
 * - time, very slowly: one drift takes about a minute;
 * - the pointer: the wash bends towards it like a lens, and a glow sits under it;
 * - the scroll: the field slides upwards and the second tint takes more room, so the light at
 *   the end of the page is not the light of the cover.
 *
 * The amplitude is deliberately low: text sits on top of this, and every colour it can produce
 * lies between tokens whose contrast with the ink is tested.
 */

/** A single triangle that covers the screen: cheaper and seam-free compared with a quad. */
export const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

/**
 * A random number for a point of an integer grid.
 *
 * It works on integers on purpose. The usual one-liner (`fract(p * 123.34)` and so on) blows up
 * the last bits of a float, and those bits depend on the graphics chip and on how its compiler
 * groups the operations. Two neighbouring cells then disagree about the corner they share, and
 * the wash breaks into flat tiles: that is what phones and laptops showed. Integer operations
 * are exact, so every chip draws the same picture. (The mixing is the PCG2D hash.)
 */
const RANDOM = `
float random(ivec2 point) {
  uvec2 v = uvec2(point) * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return float(v.x >> 8u) / 16777215.0;
}`

const HEADER = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`

/** First pass: the share of each tint, in red and green. */
export const FIELD_SHADER = `${HEADER}
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_scroll;

out vec4 color;
${RANDOM}

float noise(vec2 p) {
  vec2 corner = floor(p);
  ivec2 cell = ivec2(corner);
  vec2 f = p - corner;
  // Its slope and its curve are both zero on the edges, so the grid does not show through.
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(random(cell), random(cell + ivec2(1, 0)), u.x),
    mix(random(cell + ivec2(0, 1)), random(cell + ivec2(1, 1)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    value += amplitude * noise(p);
    // Each layer is turned as well as scaled: their grids never line up.
    p = mat2(1.62, 1.22, -1.22, 1.62) * p + vec2(17.0, 9.0);
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  float aspect = u_resolution.x / u_resolution.y;
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 pointer = vec2(u_pointer.x * aspect, u_pointer.y);

  // The lens: space is pulled towards the pointer, more strongly the closer it is.
  float reach = distance(p, pointer);
  p -= (p - pointer) * exp(-reach * reach * 5.0) * 0.22;

  // Wider than tall, like layers of sky. Scrolling slides the field.
  float t = u_time * 0.03;
  vec2 q = vec2(p.x * 0.9, p.y * 1.7 + u_scroll * 1.6);
  vec2 warp = vec2(fbm(q + vec2(t, -t * 0.6)), fbm(q + vec2(-t * 0.8, t) + 5.2));

  float first = smoothstep(0.3, 0.78, fbm(q * 1.2 + warp * 1.6 + vec2(0.0, t * 0.5)));
  float second = smoothstep(0.48, 0.9, fbm(q * 0.8 - warp * 1.2 + 3.1));

  // The texture has 256 levels: a grain of half a level hides the steps between them.
  float dither = (random(ivec2(gl_FragCoord.xy)) - 0.5) / 255.0;
  color = vec4(first + dither, second + dither, 0.0, 1.0);
}`

/** Second pass: the colours, the glow and the grain, over the whole screen. */
export const PAPER_SHADER = `${HEADER}
uniform sampler2D u_field;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_scroll;
/** Pixels of the buffer in one CSS pixel. */
uniform float u_scale;
uniform vec3 u_paper;
uniform vec3 u_wash_a;
uniform vec3 u_wash_b;
uniform vec3 u_glow;
/** The flat colour of the page, and how many CSS pixels the wash takes to leave it. */
uniform vec3 u_ground;
uniform float u_melt;

out vec4 color;
${RANDOM}

void main() {
  float aspect = u_resolution.x / u_resolution.y;
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 field = texture(u_field, uv).rg;
  float reach = distance(vec2(uv.x * aspect, uv.y), vec2(u_pointer.x * aspect, u_pointer.y));
  float near = exp(-reach * reach * 5.0);

  vec3 wash = mix(u_paper, u_wash_a, field.r);
  wash = mix(wash, u_wash_b, field.g * (0.4 + 0.6 * u_scroll));
  wash = mix(wash, u_glow, near * 0.45);

  // Paper grain: fixed to the screen, so it reads as texture and not as noise. A coarse one of
  // the size of a fibre, whatever the density of the screen, and a fine one that hides banding.
  float fibre = random(ivec2(gl_FragCoord.xy / (u_scale * 1.5)));
  float dust = random(ivec2(gl_FragCoord.xy) + 4096);
  wash += (fibre - 0.5) * 0.013 + (dust - 0.5) * 0.009;

  // Along the top and the bottom the wash, grain included, is exactly the ground: on a phone
  // the page goes on under the bars of the browser, where this canvas may not.
  float edge = min(gl_FragCoord.y, u_resolution.y - gl_FragCoord.y) / u_scale;
  wash = mix(u_ground, wash, u_melt > 0.0 ? smoothstep(0.0, u_melt, edge) : 1.0);

  color = vec4(wash, 1.0);
}`
