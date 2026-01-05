import './style.css';

import vs from '@shaders/shared.vert?raw';
import fs1 from '@shaders/circles1.frag?raw';
import fs2 from '@shaders/circles2.frag?raw';
import fs3 from '@shaders/fragments1.frag?raw';
import fs4 from '@shaders/shapes1.frag?raw';

class WebGLCanvas {
    private canvas: HTMLCanvasElement;
    private wrapper: HTMLDivElement;
    private gl: WebGL2RenderingContext;
    private programInfo: {
        program: WebGLProgram;
        attribLocations: { vertexPosition: number; };
        uniformLocations: { screenSize: WebGLUniformLocation | null; time: WebGLUniformLocation | null; };
    };
    private buffers: { position: WebGLBuffer | null; };
    private rafId: number | null = null;
    private resizeHandler: () => void;
    private fullscreenHandler: () => void;
    private size: number;
    private isFullscreen = false;

    constructor(id: string, size = 200, vertSource = vs, fragSource = fs1) {
        this.size = size;
        const wrapper = document.getElementById(id) as HTMLDivElement;
        if (!wrapper) {
            throw new Error(`wrapper element '${id}' not found`);
        }
        const canvas = wrapper.querySelector('canvas') as HTMLCanvasElement;
        if (!canvas) {
            throw new Error('canvas element not found in wrapper');
        }
        
        this.canvas = canvas;
        wrapper.className = 'canvas-card';
        this.wrapper = wrapper;

        // Wrap canvas in a positioned container for the button
        const canvasContainer = document.createElement('div');
        canvasContainer.className = 'canvas-container';
        canvas.parentElement?.insertBefore(canvasContainer, canvas);
        canvasContainer.appendChild(canvas);

        const fsBtn = document.createElement('button');
        fsBtn.type = 'button';
        fsBtn.className = 'fs-btn outline';
        fsBtn.textContent = 'Full';
        fsBtn.addEventListener('click', () => this.toggleFullscreen());
        canvasContainer.appendChild(fsBtn);

        this.resizeHandler = () => {
            const dpr = window.devicePixelRatio || 1;
            const cssW = this.isFullscreen ? window.innerWidth : this.size;
            const cssH = this.isFullscreen ? window.innerHeight : this.size;

            if (!this.isFullscreen) {
                this.wrapper.style.width = `${this.size}px`;
                this.wrapper.style.height = 'auto';
            }

            this.canvas.style.width = `${cssW}px`;
            this.canvas.style.height = `${cssH}px`;
            this.canvas.width = Math.floor(cssW * dpr);
            this.canvas.height = Math.floor(cssH * dpr);
        };

        this.fullscreenHandler = () => {
            this.isFullscreen = document.fullscreenElement === this.canvas;
            fsBtn.textContent = this.isFullscreen ? 'Exit' : 'Full';
            this.resizeHandler();
        };

        this.resizeHandler();
        window.addEventListener('resize', this.resizeHandler);
        document.addEventListener('fullscreenchange', this.fullscreenHandler);

        const gl = this.canvas.getContext('webgl2');
        if (!gl) {
            throw new Error('unable to initialize WebGL2');
        }
        this.gl = gl;

        const vertexShader = this.loadShader(gl.VERTEX_SHADER, vertSource);
        const fragmentShader = this.loadShader(gl.FRAGMENT_SHADER, fragSource);

        if (vertexShader === null || fragmentShader === null) {
            throw new Error('failed to load shaders');
        }

        const shaderProgram = this.createShaderProgram(vertexShader, fragmentShader);
        if (shaderProgram === null) {
            throw new Error('failed to create shader program');
        }

        this.programInfo = {
            program: shaderProgram,
            attribLocations: {
                vertexPosition: gl.getAttribLocation(shaderProgram, 'aVertexPosition'),
            },
            uniformLocations: {
                screenSize: gl.getUniformLocation(shaderProgram, 'uScreenSize'),
                time: gl.getUniformLocation(shaderProgram, 'uTime'),
            }
        };

        this.buffers = this.initBuffers();
    }

    start() {
        if (this.rafId !== null) return;
        this.rafId = requestAnimationFrame((t) => this.render(t));
    }

    destroy() {
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        if (this.isFullscreen && document.exitFullscreen) {
            document.exitFullscreen();
        }
        window.removeEventListener('resize', this.resizeHandler);
        document.removeEventListener('fullscreenchange', this.fullscreenHandler);
        this.wrapper.remove();
    }

    private toggleFullscreen() {
        if (!this.isFullscreen) {
            if (this.canvas.requestFullscreen) {
                this.canvas.requestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }

    private loadShader(type: number, source: string): WebGLShader | null {
        const shader = this.gl.createShader(type);
        if (shader === null) {
            console.log('unable to create shader');
            return null;
        }

        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);

        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            const info = this.gl.getShaderInfoLog(shader);
            console.log('could not compile shader \n\n' + info);
            this.gl.deleteShader(shader);
            return null;
        }
        return shader;
    }

    private createShaderProgram(vertexShader: WebGLShader, fragmentShader: WebGLShader): WebGLProgram | null {
        const shaderProgram = this.gl.createProgram();
        if (shaderProgram === null) {
            console.log('unable to create shader program');
            return null;
        }

        this.gl.attachShader(shaderProgram, vertexShader);
        this.gl.attachShader(shaderProgram, fragmentShader);
        this.gl.linkProgram(shaderProgram);

        if (!this.gl.getProgramParameter(shaderProgram, this.gl.LINK_STATUS)) {
            const info = this.gl.getProgramInfoLog(shaderProgram);
            console.log('unable to initialize the shader program: ' + info);
            return null;
        }
        return shaderProgram;
    }

    private initBuffers() {
        const positionBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, positionBuffer);

        const positions = [
            +1.0, +1.0,
            -1.0, +1.0,
            +1.0, -1.0,
            -1.0, -1.0
        ];

        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(positions), this.gl.STATIC_DRAW);

        return {
            position: positionBuffer,
        };
    }

    private drawScene(timeMs: number) {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);

        this.gl.clearColor(0.0, 0.0, 0.0, 1.0);
        this.gl.clearDepth(1.0);

        this.gl.clear(this.gl.COLOR_BUFFER_BIT);

        const numComponents = 2;
        const type = this.gl.FLOAT;
        const normalize = false;
        const stride = 0;
        const offset = 0;

        this.gl.useProgram(this.programInfo.program);

        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffers.position);
        this.gl.vertexAttribPointer(this.programInfo.attribLocations.vertexPosition, numComponents, type, normalize, stride, offset);
        this.gl.enableVertexAttribArray(this.programInfo.attribLocations.vertexPosition);

        this.gl.uniform2f(this.programInfo.uniformLocations.screenSize, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.uniform1f(this.programInfo.uniformLocations.time, timeMs / 1000.0);

        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
    }

    private render = (time: number) => {
        this.drawScene(time);
        this.rafId = requestAnimationFrame(this.render);
    };
}

    var app1 = new WebGLCanvas('circles1', 200, vs, fs1);
    app1.start();
    var app2 = new WebGLCanvas('circles2', 200, vs, fs2);
    app2.start();    
    var app3 = new WebGLCanvas('fragments1', 200, vs, fs3);
    app3.start();
        var app3 = new WebGLCanvas('shapes1', 800, vs, fs4);
    app3.start();