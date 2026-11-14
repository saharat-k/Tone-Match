import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { clamp, hexToRgb01, parsePaletteWithFallback } from '../lib/fluid';

export interface LiquidEtherProps {
  colors?: string[];
  mouseForce?: number;
  cursorSize?: number;
  resolution?: number;
  isViscous?: boolean;
  viscous?: number;
  autoDemo?: boolean;
  autoSpeed?: number;
  className?: string;
  style?: CSSProperties;
}

const baseVertexShader = `#version 300 es
  in vec2 aPosition;
  out vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const splatShaderSource = `#version 300 es
  precision highp float;
  uniform sampler2D uTarget;
  uniform float uAspectRatio;
  uniform vec3 uColor;
  uniform vec2 uPoint;
  uniform float uRadius;
  in vec2 vUv;
  out vec4 fragColor;
  void main() {
    vec2 p = vUv - uPoint;
    p.x *= uAspectRatio;
    vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
    vec3 base = texture(uTarget, vUv).xyz;
    fragColor = vec4(base + splat, 1.0);
  }
`;

const advectionShaderSource = `#version 300 es
  precision highp float;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexelSize;
  uniform float uDt;
  uniform float uDissipation;
  in vec2 vUv;
  out vec4 fragColor;
  void main() {
    vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize;
    fragColor = uDissipation * texture(uSource, coord);
  }
`;

const divergenceShaderSource = `#version 300 es
  precision highp float;
  uniform sampler2D uVelocity;
  uniform vec2 uTexelSize;
  in vec2 vUv;
  out vec4 fragColor;
  void main() {
    float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
    float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
    float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
    float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
    float div = 0.5 * (R - L + T - B);
    fragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const pressureShaderSource = `#version 300 es
  precision highp float;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  uniform vec2 uTexelSize;
  in vec2 vUv;
  out vec4 fragColor;
  void main() {
    float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
    float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
    float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
    float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
    float div = texture(uDivergence, vUv).x;
    float p = (L + R + B + T - div) * 0.25;
    fragColor = vec4(p, 0.0, 0.0, 1.0);
  }
`;

const gradientSubtractShaderSource = `#version 300 es
  precision highp float;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  uniform vec2 uTexelSize;
  in vec2 vUv;
  out vec4 fragColor;
  void main() {
    float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
    float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
    float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
    float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
    vec2 vel = texture(uVelocity, vUv).xy - 0.5 * vec2(R - L, T - B);
    fragColor = vec4(vel, 0.0, 1.0);
  }
`;

const displayShaderSource = `#version 300 es
  precision highp float;
  uniform sampler2D uDensity;
  in vec2 vUv;
  out vec4 fragColor;
  void main() {
    vec3 c = texture(uDensity, vUv).rgb;
    fragColor = vec4(c, 1.0);
  }
`;

function createShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compile failed:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram | null {
  const vs = createShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program link failed:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

interface FBO {
  fb: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

interface DoubleFBO {
  read: FBO;
  write: FBO;
  swap: () => void;
}

function createFBO(
  gl: WebGL2RenderingContext,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filtering: number
): FBO | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

  const fb = gl.createFramebuffer();
  if (!fb) {
    gl.deleteTexture(tex);
    return null;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    console.error('Framebuffer incomplete');
    gl.deleteTexture(tex);
    gl.deleteFramebuffer(fb);
    return null;
  }

  return { fb, tex, w, h };
}

function createDoubleFBO(
  gl: WebGL2RenderingContext,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filtering: number
): DoubleFBO | null {
  let fbo1 = createFBO(gl, w, h, internalFormat, format, type, filtering);
  let fbo2 = createFBO(gl, w, h, internalFormat, format, type, filtering);
  if (!fbo1 || !fbo2) return null;

  return {
    get read() {
      return fbo1!;
    },
    get write() {
      return fbo2!;
    },
    swap() {
      const temp = fbo1;
      fbo1 = fbo2;
      fbo2 = temp;
    },
  };
}

export function LiquidEther({
  colors = ['#eadaba', '#d47a72', '#faf9f6'],
  mouseForce = 22,
  cursorSize = 110,
  resolution = 0.45,
  isViscous = true,
  viscous = 30,
  autoDemo = true,
  autoSpeed = 0.3,
  className = '',
  style,
}: LiquidEtherProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const paletteRef = useRef<[number, number, number][]>([]);

  useEffect(() => {
    paletteRef.current = parsePaletteWithFallback(colors).map(hexToRgb01);
  }, [colors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setContextLost(true);
      return;
    }

    // WebGL Context Lost and Restored handlers
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };

    const handleContextRestored = () => {
      setContextLost(false);
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    // Quad geometry
    const quadVertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

    // Shader programs
    const splatProg = createProgram(gl, baseVertexShader, splatShaderSource);
    const advectProg = createProgram(gl, baseVertexShader, advectionShaderSource);
    const divProg = createProgram(gl, baseVertexShader, divergenceShaderSource);
    const pressureProg = createProgram(gl, baseVertexShader, pressureShaderSource);
    const gradSubProg = createProgram(gl, baseVertexShader, gradientSubtractShaderSource);
    const displayProg = createProgram(gl, baseVertexShader, displayShaderSource);

    if (!splatProg || !advectProg || !divProg || !pressureProg || !gradSubProg || !displayProg) {
      setContextLost(true);
      return;
    }

    let simW = Math.max(32, Math.floor((canvas.clientWidth || 300) * resolution));
    let simH = Math.max(32, Math.floor((canvas.clientHeight || 300) * resolution));

    const densityFBO = createDoubleFBO(
      gl,
      simW,
      simH,
      gl.RGBA16F,
      gl.RGBA,
      gl.HALF_FLOAT,
      gl.LINEAR
    );
    const velocityFBO = createDoubleFBO(
      gl,
      simW,
      simH,
      gl.RGBA16F,
      gl.RGBA,
      gl.HALF_FLOAT,
      gl.LINEAR
    );
    const divergenceFBO = createFBO(gl, simW, simH, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST);
    const pressureFBO = createDoubleFBO(
      gl,
      simW,
      simH,
      gl.RGBA16F,
      gl.RGBA,
      gl.HALF_FLOAT,
      gl.NEAREST
    );

    if (!densityFBO || !velocityFBO || !divergenceFBO || !pressureFBO) {
      setContextLost(true);
      return;
    }

    const resize = () => {
      const displayW = canvas.clientWidth || 300;
      const displayH = canvas.clientHeight || 300;
      if (canvas.width !== displayW || canvas.height !== displayH) {
        canvas.width = displayW;
        canvas.height = displayH;
        simW = Math.max(32, Math.floor(displayW * resolution));
        simH = Math.max(32, Math.floor(displayH * resolution));
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const renderQuad = (program: WebGLProgram) => {
      gl.useProgram(program);
      const posLoc = gl.getAttribLocation(program, 'aPosition');
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      color: [number, number, number]
    ) => {
      if (!densityFBO || !velocityFBO) return;

      // Splat velocity
      gl.useProgram(splatProg);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocityFBO.write.fb);
      gl.viewport(0, 0, simW, simH);
      gl.uniform1i(gl.getUniformLocation(splatProg, 'uTarget'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform1f(gl.getUniformLocation(splatProg, 'uAspectRatio'), simW / simH);
      gl.uniform2f(gl.getUniformLocation(splatProg, 'uPoint'), x, y);
      gl.uniform3f(gl.getUniformLocation(splatProg, 'uColor'), dx, dy, 0.0);
      gl.uniform1f(
        gl.getUniformLocation(splatProg, 'uRadius'),
        (cursorSize / (canvas.clientWidth || 300)) * 0.0035
      );
      renderQuad(splatProg);
      velocityFBO.swap();

      // Splat density color
      gl.bindFramebuffer(gl.FRAMEBUFFER, densityFBO.write.fb);
      gl.uniform1i(gl.getUniformLocation(splatProg, 'uTarget'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, densityFBO.read.tex);
      gl.uniform3f(gl.getUniformLocation(splatProg, 'uColor'), color[0], color[1], color[2]);
      renderQuad(splatProg);
      densityFBO.swap();
    };

    let lastX = 0.5;
    let lastY = 0.5;
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const x = clamp((clientX - rect.left) / rect.width, 0, 1);
      const y = clamp(1.0 - (clientY - rect.top) / rect.height, 0, 1);
      const dx = (x - lastX) * mouseForce * 3.5;
      const dy = (y - lastY) * mouseForce * 3.5;
      lastX = x;
      lastY = y;

      const palette = paletteRef.current;
      const color =
        palette.length > 0
          ? palette[Math.floor(Math.random() * palette.length)]
          : [0.9, 0.85, 0.75];
      splat(x, y, dx, dy, color as [number, number, number]);
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    let animId = 0;
    let t = 0;
    let lastTime = performance.now();

    const update = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.033);
      lastTime = time;

      if (!densityFBO || !velocityFBO || !divergenceFBO || !pressureFBO) return;

      if (autoDemo) {
        t += dt * autoSpeed * 1.5;
        const x = 0.5 + 0.28 * Math.sin(t * 1.8);
        const y = 0.5 + 0.25 * Math.cos(t * 1.3);
        const dx = 0.6 * Math.cos(t * 1.8) * mouseForce;
        const dy = -0.6 * Math.sin(t * 1.3) * mouseForce;
        const palette = paletteRef.current;
        const color = palette.length > 0 ? palette[0] : [0.9, 0.85, 0.75];
        splat(x, y, dx, dy, color as [number, number, number]);
      }

      const texelX = 1.0 / simW;
      const texelY = 1.0 / simH;

      // 1. Advect velocity (Viscous damping for creamy makeup consistency)
      const dissipationFactor = isViscous
        ? clamp(1.0 - (viscous / 1000) * 0.45, 0.94, 0.985)
        : 0.982;
      gl.useProgram(advectProg);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocityFBO.write.fb);
      gl.viewport(0, 0, simW, simH);
      gl.uniform1i(gl.getUniformLocation(advectProg, 'uVelocity'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(advectProg, 'uSource'), 0);
      gl.uniform2f(gl.getUniformLocation(advectProg, 'uTexelSize'), texelX, texelY);
      gl.uniform1f(gl.getUniformLocation(advectProg, 'uDt'), dt);
      gl.uniform1f(gl.getUniformLocation(advectProg, 'uDissipation'), dissipationFactor);
      renderQuad(advectProg);
      velocityFBO.swap();

      // 2. Advect density
      gl.bindFramebuffer(gl.FRAMEBUFFER, densityFBO.write.fb);
      gl.uniform1i(gl.getUniformLocation(advectProg, 'uVelocity'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(advectProg, 'uSource'), 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, densityFBO.read.tex);
      gl.uniform1f(gl.getUniformLocation(advectProg, 'uDissipation'), 0.984);
      renderQuad(advectProg);
      densityFBO.swap();

      // 3. Compute divergence
      gl.useProgram(divProg);
      gl.bindFramebuffer(gl.FRAMEBUFFER, divergenceFBO.fb);
      gl.viewport(0, 0, simW, simH);
      gl.uniform1i(gl.getUniformLocation(divProg, 'uVelocity'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform2f(gl.getUniformLocation(divProg, 'uTexelSize'), texelX, texelY);
      renderQuad(divProg);

      // 4. Pressure Poisson solver
      gl.useProgram(pressureProg);
      gl.uniform1i(gl.getUniformLocation(pressureProg, 'uDivergence'), 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, divergenceFBO.tex);
      gl.uniform2f(gl.getUniformLocation(pressureProg, 'uTexelSize'), texelX, texelY);

      for (let i = 0; i < 20; i++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, pressureFBO.write.fb);
        gl.uniform1i(gl.getUniformLocation(pressureProg, 'uPressure'), 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pressureFBO.read.tex);
        renderQuad(pressureProg);
        pressureFBO.swap();
      }

      // 5. Subtract gradient
      gl.useProgram(gradSubProg);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocityFBO.write.fb);
      gl.uniform1i(gl.getUniformLocation(gradSubProg, 'uPressure'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pressureFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(gradSubProg, 'uVelocity'), 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform2f(gl.getUniformLocation(gradSubProg, 'uTexelSize'), texelX, texelY);
      renderQuad(gradSubProg);
      velocityFBO.swap();

      // 6. Display to canvas
      gl.useProgram(displayProg);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1i(gl.getUniformLocation(displayProg, 'uDensity'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, densityFBO.read.tex);
      renderQuad(displayProg);

      animId = requestAnimationFrame(update);
    };

    animId = requestAnimationFrame(update);

    // Lifecycle Cleanup
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      if (gl) {
        gl.deleteBuffer(quadBuffer);
        gl.deleteProgram(splatProg);
        gl.deleteProgram(advectProg);
        gl.deleteProgram(divProg);
        gl.deleteProgram(pressureProg);
        gl.deleteProgram(gradSubProg);
        gl.deleteProgram(displayProg);
      }
    };
  }, [resolution, cursorSize, mouseForce, autoDemo, autoSpeed, isViscous, viscous]);

  const fallbackBackground = `radial-gradient(circle at 30% 40%, ${colors[0] || '#eadaba'} 0%, transparent 60%), radial-gradient(circle at 70% 60%, ${colors[1] || '#d47a72'} 0%, transparent 60%), ${colors[2] || '#faf9f6'}`;

  return (
    <div
      className={`liquid-ether-container relative w-full h-full overflow-hidden ${className}`}
      style={style}
    >
      {/* Graceful CSS Mesh Gradient Fallback Layer */}
      <div
        className={`css-mesh-fallback absolute inset-0 -z-10 pointer-events-none transition-opacity duration-700 ${
          contextLost ? 'opacity-100' : 'opacity-30'
        }`}
        style={{ background: fallbackBackground }}
      />

      <canvas
        ref={canvasRef}
        className={`block w-full h-full pointer-events-auto transition-opacity duration-500 ${
          contextLost ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
}
