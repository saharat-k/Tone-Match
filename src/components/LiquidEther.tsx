import { useEffect, useRef, type CSSProperties } from 'react';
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
    float d = texture(uDivergence, vUv).x;
    float p = (L + R + B + T - d) * 0.25;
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
    vec2 vel = texture(uVelocity, vUv).xy;
    vel -= vec2(R - L, T - B) * 0.5;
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
    c = pow(c, vec3(0.85));
    fragColor = vec4(c, 1.0);
  }
`;

function createShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vs: WebGLShader,
  fs: WebGLShader | null
): WebGLProgram | null {
  if (!fs) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.deleteProgram(p);
    return null;
  }
  return p;
}

interface FBO {
  fb: WebGLFramebuffer;
  tex: WebGLTexture;
  width: number;
  height: number;
}

interface DoubleFBO {
  read: FBO;
  write: FBO;
  swap: () => void;
}

export function LiquidEther({
  colors = ['#5227FF', '#FF9FFC', '#B19EEF'],
  mouseForce = 20,
  cursorSize = 100,
  resolution = 0.5,
  isViscous = false,
  viscous = 30,
  autoDemo = true,
  autoSpeed = 0.5,
  className = '',
  style = {},
}: LiquidEtherProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Dynamic props ref so animation loop picks up changes without tearing down WebGL
  const propsRef = useRef({
    colors: parsePaletteWithFallback(colors),
    mouseForce,
    cursorSize,
    resolution,
    isViscous,
    viscous,
    autoDemo,
    autoSpeed,
  });

  useEffect(() => {
    propsRef.current = {
      colors: parsePaletteWithFallback(colors),
      mouseForce,
      cursorSize,
      resolution,
      isViscous,
      viscous,
      autoDemo,
      autoSpeed,
    };
  }, [colors, mouseForce, cursorSize, resolution, isViscous, viscous, autoDemo, autoSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        depth: false,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      // Graceful degradation: in non-webgl2 environments (e.g. headless jsdom), canvas sits idle
      return;
    }

    gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('OES_texture_float_linear');

    const vs = createShader(gl, gl.VERTEX_SHADER, baseVertexShader);
    if (!vs) return;

    const splatProg = createProgram(
      gl,
      vs,
      createShader(gl, gl.FRAGMENT_SHADER, splatShaderSource)
    );
    const advectProg = createProgram(
      gl,
      vs,
      createShader(gl, gl.FRAGMENT_SHADER, advectionShaderSource)
    );
    const divProg = createProgram(
      gl,
      vs,
      createShader(gl, gl.FRAGMENT_SHADER, divergenceShaderSource)
    );
    const pressureProg = createProgram(
      gl,
      vs,
      createShader(gl, gl.FRAGMENT_SHADER, pressureShaderSource)
    );
    const gradSubProg = createProgram(
      gl,
      vs,
      createShader(gl, gl.FRAGMENT_SHADER, gradientSubtractShaderSource)
    );
    const displayProg = createProgram(
      gl,
      vs,
      createShader(gl, gl.FRAGMENT_SHADER, displayShaderSource)
    );

    if (!splatProg || !advectProg || !divProg || !pressureProg || !gradSubProg || !displayProg) {
      return;
    }

    const pSplat: WebGLProgram = splatProg;
    const pAdvect: WebGLProgram = advectProg;
    const pDiv: WebGLProgram = divProg;
    const pPressure: WebGLProgram = pressureProg;
    const pGradSub: WebGLProgram = gradSubProg;
    const pDisplay: WebGLProgram = displayProg;

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    function createFBO(w: number, h: number): FBO {
      const tex = gl!.createTexture()!;
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA16F, w, h, 0, gl!.RGBA, gl!.HALF_FLOAT, null);

      const fb = gl!.createFramebuffer()!;
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fb);
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, tex, 0);
      return { fb, tex, width: w, height: h };
    }

    function createDoubleFBO(w: number, h: number): DoubleFBO {
      let fbo1 = createFBO(w, h);
      let fbo2 = createFBO(w, h);
      return {
        get read() {
          return fbo1;
        },
        get write() {
          return fbo2;
        },
        swap() {
          const t = fbo1;
          fbo1 = fbo2;
          fbo2 = t;
        },
      };
    }

    let simW = 128;
    let simH = 128;
    let densityFBO: DoubleFBO | null = null;
    let velocityFBO: DoubleFBO | null = null;
    let divergenceFBO: FBO | null = null;
    let pressureFBO: DoubleFBO | null = null;

    function resize() {
      if (!canvas || !gl) return;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width || window.innerWidth));
      const h = Math.max(1, Math.floor(rect.height || window.innerHeight));

      canvas.width = w;
      canvas.height = h;

      const res = clamp(propsRef.current.resolution, 0.1, 1.0);
      simW = Math.max(128, Math.floor(w * res));
      simH = Math.max(128, Math.floor(h * res));

      densityFBO = createDoubleFBO(simW, simH);
      velocityFBO = createDoubleFBO(simW, simH);
      divergenceFBO = createFBO(simW, simH);
      pressureFBO = createDoubleFBO(simW, simH);
    }

    resize();
    window.addEventListener('resize', resize);

    function renderQuad(program: WebGLProgram) {
      if (!gl) return;
      const posLoc = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(posLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function splat(x: number, y: number, dx: number, dy: number, color: [number, number, number]) {
      if (!gl || !velocityFBO || !densityFBO || !canvas) return;
      const aspect = canvas.width / canvas.height;
      const radius = (propsRef.current.cursorSize / canvas.width) * 0.05;

      // Splat velocity
      gl.useProgram(pSplat);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocityFBO.write.fb);
      gl.viewport(0, 0, simW, simH);
      gl.uniform1i(gl.getUniformLocation(pSplat, 'uTarget'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform1f(gl.getUniformLocation(pSplat, 'uAspectRatio'), aspect);
      gl.uniform2f(gl.getUniformLocation(pSplat, 'uPoint'), x, y);
      gl.uniform3f(
        gl.getUniformLocation(pSplat, 'uColor'),
        dx * propsRef.current.mouseForce,
        dy * propsRef.current.mouseForce,
        0.0
      );
      gl.uniform1f(gl.getUniformLocation(pSplat, 'uRadius'), radius);
      renderQuad(pSplat);
      velocityFBO.swap();

      // Splat density
      gl.bindFramebuffer(gl.FRAMEBUFFER, densityFBO.write.fb);
      gl.uniform1i(gl.getUniformLocation(pSplat, 'uTarget'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, densityFBO.read.tex);
      gl.uniform3f(
        gl.getUniformLocation(pSplat, 'uColor'),
        color[0] * 0.85,
        color[1] * 0.85,
        color[2] * 0.85
      );
      renderQuad(pSplat);
      densityFBO.swap();
    }

    let lastX = 0;
    let lastY = 0;
    let hasMoved = false;
    let idleTimer = 0;
    let colorIdx = 0;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const clientX = 'clientX' in e ? e.clientX : (e.touches[0]?.clientX ?? 0);
      const clientY = 'clientY' in e ? e.clientY : (e.touches[0]?.clientY ?? 0);

      const x = (clientX - rect.left) / rect.width;
      const y = 1.0 - (clientY - rect.top) / rect.height;

      if (hasMoved) {
        const dx = (x - lastX) * 10;
        const dy = (y - lastY) * 10;
        const curColors = propsRef.current.colors;
        const curHex = curColors[colorIdx % curColors.length];
        const rgb = hexToRgb01(curHex);
        splat(x, y, dx, dy, rgb);
        colorIdx++;
      }
      lastX = x;
      lastY = y;
      hasMoved = true;
      idleTimer = 0;
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    let autoAngle = 0;
    function autoDemoStep(dt: number) {
      autoAngle += dt * propsRef.current.autoSpeed * 2.2;
      const x = 0.5 + Math.sin(autoAngle * 1.3) * 0.35;
      const y = 0.5 + Math.cos(autoAngle * 0.9) * 0.3;
      const dx = Math.cos(autoAngle * 1.3) * 0.08;
      const dy = -Math.sin(autoAngle * 0.9) * 0.08;
      const curColors = propsRef.current.colors;
      const curHex = curColors[Math.floor(autoAngle * 0.5) % curColors.length];
      splat(x, y, dx, dy, hexToRgb01(curHex));
    }

    // Initial greeting splash
    setTimeout(() => {
      if (!canvas || !gl) return;
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const curHex = propsRef.current.colors[i % propsRef.current.colors.length];
        splat(
          0.5 + Math.cos(ang) * 0.1,
          0.5 + Math.sin(ang) * 0.1,
          Math.cos(ang) * 1.5,
          Math.sin(ang) * 1.5,
          hexToRgb01(curHex)
        );
      }
    }, 200);

    let animId: number;
    let lastTime = performance.now();

    function update() {
      if (!gl || !densityFBO || !velocityFBO || !divergenceFBO || !pressureFBO || !canvas) {
        animId = requestAnimationFrame(update);
        return;
      }

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;

      idleTimer += dt;
      if (propsRef.current.autoDemo && idleTimer > 1.2) {
        autoDemoStep(dt);
      }

      const texelX = 1.0 / simW;
      const texelY = 1.0 / simH;

      // 1. Advect velocity
      gl.useProgram(pAdvect);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocityFBO.write.fb);
      gl.viewport(0, 0, simW, simH);
      gl.uniform1i(gl.getUniformLocation(pAdvect, 'uVelocity'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(pAdvect, 'uSource'), 0);
      gl.uniform2f(gl.getUniformLocation(pAdvect, 'uTexelSize'), texelX, texelY);
      gl.uniform1f(gl.getUniformLocation(pAdvect, 'uDt'), dt);
      gl.uniform1f(
        gl.getUniformLocation(pAdvect, 'uDissipation'),
        propsRef.current.isViscous ? 0.95 : 0.985
      );
      renderQuad(pAdvect);
      velocityFBO.swap();

      // 2. Advect density
      gl.bindFramebuffer(gl.FRAMEBUFFER, densityFBO.write.fb);
      gl.uniform1i(gl.getUniformLocation(pAdvect, 'uSource'), 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, densityFBO.read.tex);
      gl.uniform1f(gl.getUniformLocation(pAdvect, 'uDissipation'), 0.982);
      renderQuad(pAdvect);
      densityFBO.swap();

      // 3. Compute divergence
      gl.useProgram(pDiv);
      gl.bindFramebuffer(gl.FRAMEBUFFER, divergenceFBO.fb);
      gl.viewport(0, 0, simW, simH);
      gl.uniform1i(gl.getUniformLocation(pDiv, 'uVelocity'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform2f(gl.getUniformLocation(pDiv, 'uTexelSize'), texelX, texelY);
      renderQuad(pDiv);

      // 4. Pressure Poisson solver
      gl.useProgram(pPressure);
      gl.uniform1i(gl.getUniformLocation(pPressure, 'uDivergence'), 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, divergenceFBO.tex);
      gl.uniform2f(gl.getUniformLocation(pPressure, 'uTexelSize'), texelX, texelY);

      for (let i = 0; i < 20; i++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, pressureFBO.write.fb);
        gl.uniform1i(gl.getUniformLocation(pPressure, 'uPressure'), 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pressureFBO.read.tex);
        renderQuad(pPressure);
        pressureFBO.swap();
      }

      // 5. Subtract gradient
      gl.useProgram(pGradSub);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocityFBO.write.fb);
      gl.uniform1i(gl.getUniformLocation(pGradSub, 'uPressure'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pressureFBO.read.tex);
      gl.uniform1i(gl.getUniformLocation(pGradSub, 'uVelocity'), 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, velocityFBO.read.tex);
      gl.uniform2f(gl.getUniformLocation(pGradSub, 'uTexelSize'), texelX, texelY);
      renderQuad(pGradSub);
      velocityFBO.swap();

      // 6. Display to canvas
      gl.useProgram(pDisplay);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1i(gl.getUniformLocation(pDisplay, 'uDensity'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, densityFBO.read.tex);
      renderQuad(pDisplay);

      animId = requestAnimationFrame(update);
    }

    animId = requestAnimationFrame(update);

    // Lifecycle Cleanup
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);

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
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block w-full h-full pointer-events-auto ${className}`}
      style={style}
    />
  );
}
