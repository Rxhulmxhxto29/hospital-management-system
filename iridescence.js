// Iridescence Background Effect using OGL

const vertexShader = `
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`;

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uColor;
uniform vec3 uResolution;
uniform vec2 uMouse;
uniform float uAmplitude;
uniform float uSpeed;

varying vec2 vUv;

void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 uv = (vUv.xy * 2.0 - 1.0) * uResolution.xy / mr;

  uv += (uMouse - vec2(0.5)) * uAmplitude;

  float d = -uTime * 0.5 * uSpeed;
  float a = 0.0;
  for (float i = 0.0; i < 8.0; ++i) {
    a += cos(i - d - a * uv.x);
    d += sin(uv.y * i + a);
  }
  d += uTime * 0.5 * uSpeed;
  vec3 col = vec3(cos(uv * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5) * uColor;
  gl_FragColor = vec4(col, 1.0);
}
`;

class IridescenceBackground {
  constructor(options = {}) {
    this.canvas = document.getElementById('iridescence-canvas');
    this.color = options.color || [0.0, 0.94, 1.0]; // Neon cyan
    this.speed = options.speed || 1.0;
    this.amplitude = options.amplitude || 0.1;
    this.mouseReact = options.mouseReact !== undefined ? options.mouseReact : true;
    this.mousePos = { x: 0.5, y: 0.5 };
    
    this.init();
  }

  init() {
    const { Renderer, Program, Mesh, Color, Triangle } = window.OGL;
    
    this.renderer = new Renderer({ canvas: this.canvas, alpha: true });
    const gl = this.renderer.gl;
    gl.clearColor(0, 0, 0, 0);

    this.resize = this.resize.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.update = this.update.bind(this);

    window.addEventListener('resize', this.resize);
    this.resize();

    const geometry = new Triangle(gl);
    this.program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new Color(...this.color) },
        uResolution: {
          value: new Color(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height)
        },
        uMouse: { value: new Float32Array([this.mousePos.x, this.mousePos.y]) },
        uAmplitude: { value: this.amplitude },
        uSpeed: { value: this.speed }
      }
    });

    this.mesh = new Mesh(gl, { geometry, program: this.program });

    if (this.mouseReact) {
      document.addEventListener('mousemove', this.handleMouseMove);
    }

    this.startTime = Date.now();
    this.update();
  }

  resize() {
    const scale = window.devicePixelRatio || 1;
    this.renderer.setSize(window.innerWidth * scale, window.innerHeight * scale);
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    
    if (this.program) {
      const gl = this.renderer.gl;
      this.program.uniforms.uResolution.value = new window.OGL.Color(
        gl.canvas.width,
        gl.canvas.height,
        gl.canvas.width / gl.canvas.height
      );
    }
  }

  handleMouseMove(e) {
    this.mousePos.x = e.clientX / window.innerWidth;
    this.mousePos.y = 1.0 - (e.clientY / window.innerHeight);
    this.program.uniforms.uMouse.value[0] = this.mousePos.x;
    this.program.uniforms.uMouse.value[1] = this.mousePos.y;
  }

  update() {
    this.animationId = requestAnimationFrame(this.update);
    const time = (Date.now() - this.startTime) * 0.001;
    this.program.uniforms.uTime.value = time;
    this.renderer.render({ scene: this.mesh });
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener('resize', this.resize);
    if (this.mouseReact) {
      document.removeEventListener('mousemove', this.handleMouseMove);
    }
    if (this.renderer && this.renderer.gl) {
      const loseContext = this.renderer.gl.getExtension('WEBGL_lose_context');
      if (loseContext) {
        loseContext.loseContext();
      }
    }
  }
}

// Initialize when DOM is ready
let iridescenceBackground = null;

document.addEventListener('DOMContentLoaded', function() {
  // Wait for OGL library to load
  setTimeout(() => {
    if (window.OGL) {
      iridescenceBackground = new IridescenceBackground({
        color: [0.0, 0.94, 1.0], // Neon cyan matching theme
        speed: 1.0,
        amplitude: 0.15,
        mouseReact: true
      });
    }
  }, 100);
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
  if (iridescenceBackground) {
    iridescenceBackground.destroy();
  }
});
