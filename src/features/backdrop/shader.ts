/**
 * The two GLSL programs of the living background.
 *
 * The picture is a wash: paper tinted by two colours that drift like ink in water, or like the
 * bands of a sky reflected on a bay. It is built from value noise layered four times (fbm) and
 * bent by itself (domain warping), which gives slow, soft, never-repeating shapes for a few
 * dozen instructions per pixel.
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

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_scroll;
uniform vec3 u_paper;
uniform vec3 u_wash_a;
uniform vec3 u_wash_b;
uniform vec3 u_glow;

out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), u.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    value += amplitude * noise(p);
    p = p * 2.03 + vec2(17.0, 9.0);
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
  float distanceToPointer = distance(p, pointer);
  float near = exp(-distanceToPointer * distanceToPointer * 5.0);
  p -= (p - pointer) * near * 0.22;

  // Wider than tall, like layers of sky. Scrolling slides the field.
  float t = u_time * 0.03;
  vec2 q = vec2(p.x * 0.9, p.y * 1.7 + u_scroll * 1.6);
  vec2 warp = vec2(fbm(q + vec2(t, -t * 0.6)), fbm(q + vec2(-t * 0.8, t) + 5.2));

  float first = smoothstep(0.3, 0.78, fbm(q * 1.2 + warp * 1.6 + vec2(0.0, t * 0.5)));
  float second = smoothstep(0.48, 0.9, fbm(q * 0.8 - warp * 1.2 + 3.1));

  vec3 wash = mix(u_paper, u_wash_a, first);
  wash = mix(wash, u_wash_b, second * (0.4 + 0.6 * u_scroll));
  wash = mix(wash, u_glow, near * 0.45);

  // Paper grain: fixed to the screen, so it reads as texture and not as noise.
  wash += (hash(gl_FragCoord.xy) - 0.5) * 0.022;

  color = vec4(wash, 1.0);
}`
