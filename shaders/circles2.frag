#version 300 es

#if GL_ES
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uScreenSize;

out vec4 fragColor;

const float PI = 3.14159265359;

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - uScreenSize) / uScreenSize.y;

  vec4 c1 = vec4(sin(length(uv * 16.) * mod(uTime, PI)), sin(length(uv * 16.) * mod(uTime, 3. * PI)), sin(length(uv * 16.) * mod(uTime, 5. * PI)), 0.0);
  vec4 c2 = vec4(sin(uv.x * 10. + mod(uTime, 3.0)), sin(uv.y * 10. + mod(uTime, 7.0)), sin((uv.x + uv.y) * 10. + mod(uTime, 11.0)), 1.0);
  fragColor = vec4(c1 + c2);
}