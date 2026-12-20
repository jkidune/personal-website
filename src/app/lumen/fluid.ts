// Slow smoke-blue fluid for the Lumen stage. Same domain-warped noise as the
// Barons house shader, recoloured to Lumen's slate ramp.

const FRAG = `precision highp float;uniform vec2 r;uniform float t;
vec3 h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(vec3(p.x*p.y*p.z,p.x*p.y,p.y*p.z));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
float a=h(vec3(i,0)).x,b=h(vec3(i+vec2(1,0),0)).x,c=h(vec3(i+vec2(0,1),0)).x,d=h(vec3(i+1.,0)).x;
return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.55;for(int i=0;i<3;i++){v+=a*n(p);p=p*1.9+5.1;a*=.45;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r.y;float s=t*.035;
vec2 q=vec2(fbm(uv*.6+vec2(s,-s*.7)),fbm(uv*.6+vec2(3.1-s*.8,1.3+s)));
vec2 w=vec2(fbm(uv*.55+2.2*q+vec2(1.7,9.2)),fbm(uv*.55+2.2*q+vec2(8.3,2.8)));
float v=fbm(uv*.5+2.8*w+vec2(s*.4,0.));
v=smoothstep(.36,.72,v);
float fade=smoothstep(0.,1.,gl_FragCoord.y/r.y);
v*=mix(.55,1.,fade);
vec3 c0=vec3(.035,.035,.045),c1=vec3(.085,.12,.19),c2=vec3(.25,.34,.48),c3=vec3(.74,.79,.87);
vec3 col=v<.3?mix(c0,c1,smoothstep(0.,.3,v)):v<.68?mix(c1,c2,(v-.3)/.38):mix(c2,c3,clamp((v-.68)/.32,0.,1.));
gl_FragColor=vec4(col,1);}`;

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}";

export const FLUID_FALLBACK =
  "radial-gradient(120% 90% at 30% 0%, #6d82a3 0%, #2a3a55 38%, #121722 70%, #0d0c0b 100%)";

/** Starts the fluid inside `stage` (which must contain a <canvas>). Returns a stop function. */
export function startFluid(stage: HTMLElement, seed = 0): () => void {
  const canvas = stage.querySelector("canvas");
  const gl = canvas?.getContext("webgl", { premultipliedAlpha: false });
  if (!canvas || !gl) {
    stage.style.background = FLUID_FALLBACK;
    return () => {};
  }

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    stage.style.background = FLUID_FALLBACK;
    return () => {};
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(program, "r");
  const uTime = gl.getUniformLocation(program, "t");

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  let frame = 0;
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
  });
  observer.observe(stage);

  const draw = (ms: number) => {
    if (visible) {
      const width = Math.round(stage.clientWidth * dpr);
      const height = Math.round(stage.clientHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, seed + (reduce ? 0 : ms / 1000));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (!reduce) frame = requestAnimationFrame(draw);
  };
  draw(0);
  const onResize = () => draw(0);
  if (reduce) window.addEventListener("resize", onResize);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("resize", onResize);
  };
}
