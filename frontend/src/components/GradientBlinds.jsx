import { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle, Vec2 } from 'ogl';

import './GradientBlinds.css';

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;

uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec3 uColor4;

uniform float uAngle;
uniform float uNoise;
uniform float uBlindCount;
uniform float uBlindMinWidth;
uniform float uSpotlightRadius;
uniform float uSpotlightSoftness;
uniform float uSpotlightOpacity;

varying vec2 vUv;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

void main() {
  vec2 st = gl_FragCoord.xy / uResolution.xy;
  st.x *= uResolution.x / uResolution.y;

  vec2 aspectMouse = uMouse / uResolution.xy;
  aspectMouse.x *= uResolution.x / uResolution.y;

  float angleRad = uAngle * 3.14159 / 180.0;
  vec2 dir = vec2(cos(angleRad), sin(angleRad));
  float projection = dot(st, dir);

  float widthFactor = max(uBlindMinWidth / uResolution.y, 1.0 / uBlindCount);
  float blindIndex = floor(projection / widthFactor);
  float blindPhase = fract(projection / widthFactor);

  float timeOffset = uTime * 0.1 + blindIndex * 0.5;
  vec3 colorA = mix(uColor1, uColor2, sin(timeOffset) * 0.5 + 0.5);
  vec3 colorB = mix(uColor3, uColor4, cos(timeOffset * 1.2) * 0.5 + 0.5);

  float gradientPhase = fract(blindPhase + sin(uTime * 0.2 + blindIndex) * 0.1);
  vec3 baseColor = mix(colorA, colorB, smoothstep(0.0, 1.0, gradientPhase));

  float noiseVal = (random(st + uTime * 0.01) - 0.5) * uNoise;
  baseColor += noiseVal;

  float dist = distance(st, aspectMouse);
  float spotlight = smoothstep(uSpotlightRadius, uSpotlightRadius - uSpotlightSoftness, dist);
  baseColor += vec3(spotlight * uSpotlightOpacity);

  gl_FragColor = vec4(baseColor, 1.0);
}
`;

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [
        parseInt(result[1], 16) / 255,
        parseInt(result[2], 16) / 255,
        parseInt(result[3], 16) / 255,
      ]
    : [0, 0, 0];
};

export default function GradientBlinds({
  gradientColors = ['#1a237e', '#3949ab', '#5c6bc0', '#7986cb'],
  angle = 45,
  noise = 0.1,
  blindCount = 10,
  blindMinWidth = 50,
  spotlightRadius = 0.5,
  spotlightSoftness = 0.8,
  spotlightOpacity = 0.5,
  mouseDampening = 0.1,
  mixBlendMode = 'normal',
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const renderer = new Renderer({ alpha: true, antialias: true });
    const gl = renderer.gl;
    containerRef.current.appendChild(gl.canvas);

    const mouse = new Vec2(window.innerWidth / 2, window.innerHeight / 2);
    const targetMouse = new Vec2(window.innerWidth / 2, window.innerHeight / 2);

    const handleMouseMove = (e) => {
      const rect = gl.canvas.getBoundingClientRect();
      targetMouse.set(e.clientX - rect.left, rect.height - (e.clientY - rect.top));
    };

    window.addEventListener('mousemove', handleMouseMove);

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new Vec2(gl.canvas.width, gl.canvas.height) },
        uMouse: { value: mouse },
        uColor1: { value: hexToRgb(gradientColors[0]) },
        uColor2: { value: hexToRgb(gradientColors[1]) },
        uColor3: { value: hexToRgb(gradientColors[2]) },
        uColor4: { value: hexToRgb(gradientColors[3]) },
        uAngle: { value: angle },
        uNoise: { value: noise },
        uBlindCount: { value: blindCount },
        uBlindMinWidth: { value: blindMinWidth },
        uSpotlightRadius: { value: spotlightRadius },
        uSpotlightSoftness: { value: spotlightSoftness },
        uSpotlightOpacity: { value: spotlightOpacity },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });

    const handleResize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height);
      program.uniforms.uResolution.value.set(gl.canvas.width, gl.canvas.height);
      targetMouse.set(rect.width / 2, rect.height / 2);
    };

    // Initial size
    handleResize();
    window.addEventListener('resize', handleResize);

    let animationFrameId;
    const render = (time) => {
      mouse.x += (targetMouse.x - mouse.x) * mouseDampening;
      mouse.y += (targetMouse.y - mouse.y) * mouseDampening;

      program.uniforms.uTime.value = time * 0.001;
      program.uniforms.uMouse.value = mouse;

      renderer.render({ scene: mesh });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (containerRef.current && gl.canvas.parentNode === containerRef.current) {
        containerRef.current.removeChild(gl.canvas);
      }
    };
  }, [
    gradientColors,
    angle,
    noise,
    blindCount,
    blindMinWidth,
    spotlightRadius,
    spotlightSoftness,
    spotlightOpacity,
    mouseDampening,
  ]);

  return (
    <div
      ref={containerRef}
      className="gradient-blinds"
      style={{ mixBlendMode }}
    />
  );
}
