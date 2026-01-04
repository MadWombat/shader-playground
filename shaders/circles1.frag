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
  
  fragColor = vec4(sin(length(uv * 16.) * mod(uTime, PI)), sin(length(uv * 16.) * mod(uTime, 3. * PI)), sin(length(uv * 16.) * mod(uTime, 5. * PI)), 1.0);
}