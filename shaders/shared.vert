#version 300 es

in vec4 aVertexPosition;
uniform vec2 uScreenSize;

void main() {
  gl_Position = aVertexPosition;
}