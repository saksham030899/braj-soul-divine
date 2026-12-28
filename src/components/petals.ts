import {
  Color, DirectionalLight, DoubleSide, HemisphereLight, InstancedMesh,
  MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry, Scene, WebGLRenderer,
} from "three";

// A tapered, cupped surface gives each petal a curved silhouette as it turns.
function petalSurface() {
  const surface = new PlaneGeometry(1, 1, 10, 12);
  const vertices = surface.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const width = Math.sqrt(Math.max(0, 1 - 4 * y * y)) * (0.64 + y * 0.38);
    vertices.setXYZ(i, x * width, y, 0.38 * x * x + 0.54 * y * y + 0.2 * x * y);
  }
  surface.computeVertexNormals();
  return surface;
}

export function mountPetals(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(44, 1, 0.1, 24);
  camera.position.z = 8;
  const light = new DirectionalLight(0xffedd8, 2.2);
  light.position.set(4, 3, 5);
  scene.add(light, new HemisphereLight(0xfff3dc, 0xffc597, 2));

  const petals = new InstancedMesh(petalSurface(), new MeshStandardMaterial({
    side: DoubleSide, roughness: 0.65, emissive: 0x5c1800,
  }), 32);
  petals.frustumCulled = false;
  const colors = [0xff9216, 0xffbb34, 0xff7031, 0xffad6c];
  for (let i = 0; i < petals.count; i++) petals.setColorAt(i, new Color(colors[i % colors.length]));
  scene.add(petals);
  const transform = new Object3D();
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    petals.count = w < 640 ? 14 : 32;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(w, h, false);
  });
  resize.observe(canvas);

  let wind = 0, targetWind = 0, elapsed = 0, last = 0, frame = 0;
  function pointer(event: PointerEvent) {
    targetWind = event.clientX / window.innerWidth - 0.5;
  }
  function animate(now: number) {
    frame = requestAnimationFrame(animate);
    if (now - last < 1000 / 32) return;
    elapsed += Math.min((now - last) / 1000, 0.06);
    last = now;
    wind += (targetWind - wind) * 0.055;
    for (let i = 0; i < petals.count; i++) {
      const phase = i * 2.4;
      const depth = 3.5 + (i * 4.67) % 10;
      const height = depth * 0.808;
      const t = elapsed * (0.035 + (i % 7) * 0.004);
      const x = (0.618 * i + t * 0.35) % 1 - 0.5;
      const y = 0.5 - ((0.393 * i + t) % 1);
      transform.position.set(
        x * height * camera.aspect * 1.13 + Math.sin(phase + elapsed * 0.7) * 0.31 + wind * 0.7,
        y * height * 1.15, 8 - depth
      );
      transform.rotation.set(phase + elapsed * 1.2, elapsed + i, phase + Math.sin(elapsed + phase));
      transform.scale.setScalar(0.055 + (i % 5) * 0.015);
      transform.updateMatrix();
      petals.setMatrixAt(i, transform.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  let visible = false;
  function schedule() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  viewport.observe(canvas);
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("pointermove", pointer);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", schedule);
    window.removeEventListener("pointermove", pointer);
    viewport.disconnect();
    resize.disconnect();
    petals.geometry.dispose();
    petals.material.dispose();
    petals.dispose();
    renderer.dispose();
  };
}
