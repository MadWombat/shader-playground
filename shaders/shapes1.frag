#version 300 es

#if GL_ES
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uScreenSize;

out vec4 fragColor;

const float PI = 3.14159265359;

float scene(vec3 p) {
  return length(p) - 1.0; // Sphere SDF
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - uScreenSize) / uScreenSize.y;

  vec3 ro = vec3(0.0, 0.0, -5.0);
  vec3 rd = normalize(vec3(uv, 1.0));

  float t = 0.0;
  vec3 col = vec3(0.0);

  for (int i = 0; i < 80; i++) {
    vec3 p = ro + rd * t;
    float d = scene(p);

    if (d < 0.001 || t > 100.0) { break; }
    t += d;
  }

  fragColor = vec4(vec3(t * 0.16), 1.0);
}