import {
  DepthTexture, Mesh, NearestFilter, OrthographicCamera, PlaneGeometry, Scene,
  ShaderMaterial, SRGBColorSpace, Vector2, WebGLRenderTarget,
  type Camera, type Object3D, type WebGLRenderer,
} from 'three';

// Logical pixels stay square. On narrow screens preserve detail in the short dimension.
// The original camera and the DOM keep using CSS pixels for aim, ray casting and touch.
export function pixelSize(width: number, height: number, shortEdge: number) {
  const scale = Math.min(1, shortEdge / Math.min(width, height), 960 / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function createPixelRenderer(renderer: WebGLRenderer) {
  const depth = new DepthTexture(1, 1);
  const target = new WebGLRenderTarget(1, 1, {
    depthTexture: depth, minFilter: NearestFilter, magFilter: NearestFilter,
    generateMipmaps: false, colorSpace: SRGBColorSpace,
  });
  const step = new Vector2(1, 1);
  const pass = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const material = new ShaderMaterial({
    uniforms: { imageMap: { value: target.texture }, depthMap: { value: depth }, texel: { value: step } },
    depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 p;
      void main() {
        p = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      uniform sampler2D imageMap, depthMap;
      uniform vec2 texel;
      varying vec2 p;
      void main() {
        vec2 uv = (floor(p / texel) + .5) * texel;
        vec3 rgb = linearToOutputTexel(texture2D(imageMap, uv)).rgb;
        // Draw on the far side of a depth discontinuity, not across fine floor markings.
        float z = texture2D(depthMap, uv).r;
        vec2 x = vec2(texel.x, 0.), y = vec2(0., texel.y);
        float nearZ = min(min(texture2D(depthMap, uv-x).r, texture2D(depthMap, uv+x).r),
                          min(texture2D(depthMap, uv-y).r, texture2D(depthMap, uv+y).r));
        float ink = smoothstep(.003, .009, z - nearZ);
        float light = dot(rgb, vec3(.24, .66, .1));
        // Cool shadows, warm highlights and a narrow ink contour. Keep magic and warnings bright.
        rgb = mix(vec3(light), rgb, 1.13);
        rgb += mix(vec3(.005,.006,.044), vec3(.042,.014,-.01), light);
        rgb = mix(rgb, vec3(.052,.042,.108), .66*ink*(1.-smoothstep(.42,.86,light)));
        rgb = floor(clamp(rgb,0.,1.) * 31. + .5) / 31.;
        gl_FragColor = vec4(rgb, 1.);
      }`,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  pass.add(quad);
  return {
    domElement: renderer.domElement,
    resize(width: number, height: number, shortEdge: number) {
      const size = pixelSize(width, height, shortEdge);
      target.setSize(size.width, size.height);
      step.set(1 / size.width, 1 / size.height);
    },
    render(world: Object3D, view: Camera) {
      renderer.setRenderTarget(target);
      try {
        renderer.render(world, view);
      } finally {
        renderer.setRenderTarget(null);
      }
      renderer.render(pass, camera);
    },
    dispose() {
      target.dispose();
      quad.geometry.dispose();
      material.dispose();
    },
  };
}
