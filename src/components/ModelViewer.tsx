import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { TrackballControls, useGLTF, Center, Environment, Lightformer } from "@react-three/drei";
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { Box3, PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from "three";
import type { TrackballControls as TrackballControlsImpl } from "three-stdlib";
import {
  MODEL_CAMERA_DISTANCE,
  MODEL_CAMERA_FOV,
  isModifiedWheelZoom,
  modelScale,
  wheelZoomFactor,
} from "@/lib/model-viewer";

class ModelErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  override state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  override render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function Model({ url, aspect }: { url: string; aspect: number }) {
  const { scene: source } = useGLTF(url);
  const scene = useMemo(() => source.clone(true), [source]);
  // The source scene stays unscaled: measuring an already scaled primitive
  // creates a feedback loop whenever the canvas is resized.
  const bounds = useMemo(() => {
    const size = new Box3().setFromObject(scene).getSize(new Vector3());
    return new Vector3(size.y, size.x, size.z);
  }, [scene]);
  const ready = useRef(false);
  useFrame(({ gl }) => {
    if (ready.current) return;
    ready.current = true;
    requestAnimationFrame(() => gl.domElement.parentElement?.setAttribute("data-scene-ready", ""));
  });
  const scale = modelScale(bounds, aspect);
  return (
    <Center>
      <group rotation={[0, Math.PI, Math.PI / 2]} scale={scale}>
        <primitive object={scene} />
      </group>
    </Center>
  );
}

function FramedModel({
  url,
  slotRef,
}: {
  url?: string | undefined;
  slotRef: RefObject<HTMLDivElement | null>;
}) {
  const { camera, gl, size, invalidate } = useThree();
  const [aspect, setAspect] = useState(1);
  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot || !(camera instanceof PerspectiveCamera)) return;
    const frame = () => {
      const bounds = slot.getBoundingClientRect();
      const canvas = gl.domElement.getBoundingClientRect();
      if (!bounds.width || !bounds.height || !canvas.width || !canvas.height) return;
      // Extend the original projection over the entire hero, keeping the
      // initial phone position and pixel size while removing the small clip box.
      camera.setViewOffset(
        bounds.width,
        bounds.height,
        canvas.left - bounds.left,
        canvas.top - bounds.top,
        canvas.width,
        canvas.height,
      );
      setAspect(bounds.width / bounds.height);
      invalidate();
    };
    frame();
    const observer = new ResizeObserver(frame);
    observer.observe(slot);
    return () => observer.disconnect();
  }, [camera, gl, size.width, size.height, slotRef, invalidate]);
  return url ? <Model url={url} aspect={aspect} /> : null;
}

function ViewerControls() {
  const controls = useRef<TrackballControlsImpl>(null);
  const { gl, camera } = useThree();
  const minDistance = 1.6;
  const maxDistance = 8;
  useEffect(() => {
    const canvas = gl.domElement;
    const ray = new Raycaster();
    const plane = new Plane();
    const pointer = new Vector2();
    const normal = new Vector3();
    const before = new Vector3();
    const after = new Vector3();
    const offset = new Vector3();
    const worldUp = new Vector3(0, 1, 0);
    const cameraRight = new Vector3();
    const onWheel = (event: WheelEvent) => {
      const trackball = controls.current;
      if (!trackball?.enabled) return;
      // Let ordinary wheel gestures scroll the page; modified gestures zoom the model.
      event.stopImmediatePropagation();
      if (!isModifiedWheelZoom(event.ctrlKey, event.metaKey)) return;
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        (-(event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      camera.getWorldDirection(normal);
      plane.setFromNormalAndCoplanarPoint(normal, trackball.target);
      ray.setFromCamera(pointer, camera);
      const anchored = ray.ray.intersectPlane(plane, before);
      const distance = camera.position.distanceTo(trackball.target);
      const nextDistance = Math.max(
        minDistance,
        Math.min(maxDistance, distance * wheelZoomFactor(event.deltaY, event.deltaMode)),
      );
      offset.copy(camera.position).sub(trackball.target).setLength(nextDistance);
      camera.position.copy(trackball.target).add(offset);
      camera.updateMatrixWorld();
      ray.setFromCamera(pointer, camera);
      if (anchored && ray.ray.intersectPlane(plane, after)) {
        before.sub(after);
        camera.position.add(before);
        trackball.target.add(before);
        trackball.update();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.key.startsWith("Arrow")) return;
      const trackball = controls.current;
      if (!trackball?.enabled) return;
      event.preventDefault();
      const step = 0.12;
      offset.copy(camera.position).sub(trackball.target);
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        offset.applyAxisAngle(worldUp, event.key === "ArrowLeft" ? step : -step);
      } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        cameraRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
        offset.applyAxisAngle(cameraRight, event.key === "ArrowUp" ? step : -step);
      } else {
        return;
      }
      camera.position.copy(trackball.target).add(offset);
      camera.lookAt(trackball.target);
      trackball.update();
    };
    // Capture prevents the library's per-event wheel step from also firing.
    canvas.addEventListener("wheel", onWheel, { passive: false, capture: true });
    canvas.addEventListener("keydown", onKeyDown);
    return () => {
      canvas.removeEventListener("wheel", onWheel, { capture: true });
      canvas.removeEventListener("keydown", onKeyDown);
    };
  }, [gl, camera]);
  return (
    <TrackballControls
      ref={controls}
      noRotate={false}
      noZoom
      noPan
      minDistance={minDistance}
      maxDistance={maxDistance}
      rotateSpeed={1.15}
      dynamicDampingFactor={0.12}
    />
  );
}

export default function ModelViewer({
  url,
  slotRef,
}: {
  url?: string | undefined;
  slotRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, MODEL_CAMERA_DISTANCE], fov: MODEL_CAMERA_FOV }}
      resize={{ scroll: false }}
      onCreated={({ gl }) => {
        gl.domElement.tabIndex = 0;
        gl.domElement.setAttribute(
          "aria-label",
          "Interactive 3D phone model. Use arrow keys to rotate.",
        );
      }}
    >
      <ambientLight color="#d8edff" intensity={0.9} />
      <directionalLight color="#ffffff" position={[0, 2, 6]} intensity={2.8} />
      <directionalLight color="#a6e3ff" position={[-4, 2, 3]} intensity={1.6} />
      <directionalLight color="#ffd2a8" position={[4, -1, 2]} intensity={1.5} />
      <directionalLight color="#ffffff" position={[0, 4, -3]} intensity={1.3} />
      <Environment>
        <Lightformer
          intensity={3.2}
          color="#ffffff"
          position={[0, 0, 4]}
          rotation={[0, Math.PI, 0]}
          scale={[8, 5, 1]}
        />
        <Lightformer intensity={2.5} position={[0, 5, 0]} scale={[10, 2, 1]} />
        <Lightformer
          intensity={2}
          color="#78c0e0"
          position={[-5, 1, -1]}
          rotation-y={Math.PI / 2}
          scale={[20, 1, 1]}
        />
        <Lightformer
          intensity={1.5}
          color="#ffd2a8"
          position={[4, -1, 2]}
          rotation-y={-Math.PI / 4}
          scale={[6, 2, 1]}
        />
        <Lightformer intensity={2} position={[0, 0, -4]} scale={[8, 5, 1]} />
        <Lightformer
          intensity={1.8}
          color="#a6e3ff"
          position={[-4, 0, 0]}
          rotation-y={Math.PI / 2}
          scale={[8, 5, 1]}
        />
        <Lightformer
          intensity={1.8}
          color="#ffd2a8"
          position={[4, 0, 0]}
          rotation-y={-Math.PI / 2}
          scale={[8, 5, 1]}
        />
      </Environment>
      <ModelErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <FramedModel url={url} slotRef={slotRef} />
        </Suspense>
      </ModelErrorBoundary>
      <ViewerControls />
    </Canvas>
  );
}
