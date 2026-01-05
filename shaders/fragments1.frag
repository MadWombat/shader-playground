#version 300 es

#if GL_ES
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uScreenSize;

out vec4 fragColor;

const float PI = 3.14159265359;

vec3 pallete(in float t) {
  vec3 a = vec3(0.734, 0.489, 0.720);
  vec3 b = vec3(0.218, 0.976, 0.836);
  vec3 c = vec3(1.164, 1.087, 0.693);
  vec3 d = vec3(2.570, 4.634, 3.723);

  return a + b * cos(2.0 * PI * (c * t + d));
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - uScreenSize) / uScreenSize.y;
  vec2 uv0 = uv;
  vec3 final = vec3(0.);

  for (float i = 0.0; i < 4.0; i++) {
    uv = fract(uv * 1.5) - 0.5;

    float d = length(uv) * exp(-length(uv0));

    vec3 col = pallete(length(uv0) + i * 0.4 + uTime * 0.4);

    d = sin(d * 8.0 + uTime) / 8.0;
    d = abs(d);

    d = pow(0.01 / d, 1.4);

    final += col * d;
  }

  fragColor = vec4(final, 1.0);
}