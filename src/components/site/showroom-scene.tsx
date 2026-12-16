import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";

import carModel from "@/assets/models/showroom-car.glb.asset.json";

export interface Hotspot {
  id: "fuel" | "trunk" | "insurance" | "deposit";
  label: string;
  value: string;
  detail: string;
}

const TARGET = new THREE.Vector3(0, 0.6, 0);
const CAR_LENGTH = 4.4;

useGLTF.preload(carModel.url);

function HotspotPin({
  position,
  spot,
  active,
  onToggle,
}: {
  position: [number, number, number];
  spot: Hotspot;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <Html position={position} center zIndexRange={[30, 0]}>
      <div className="relative">
        <button
          type="button"
          aria-label={spot.label}
          aria-expanded={active}
          onClick={onToggle}
          className="relative flex size-7 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-background/70 backdrop-blur-sm"
        >
          <span className="animate-pulse-ring absolute inset-0 rounded-full border border-primary-glow" />
          <span className="size-2.5 rounded-full bg-gradient-primary" />
        </button>
        {active ? (
          <div className="glass absolute top-9 left-1/2 w-52 -translate-x-1/2 rounded-xl p-3 text-left shadow-card">
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">{spot.label}</p>
            <p className="mt-1 font-mono text-lg font-bold text-foreground">{spot.value}</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">{spot.detail}</p>
          </div>
        ) : null}
      </div>
    </Html>
  );
}

function Car({
  paint,
  hotspots,
  activeSpot,
  onSpot,
}: {
  paint: string;
  hotspots: Hotspot[];
  activeSpot: string | null;
  onSpot: (id: string | null) => void;
}) {
  const { scene } = useGLTF(carModel.url);
  // One normalised clone: scaled to a real car length, centred, wheels on the floor.
  const car = useMemo(() => {
    const object = scene.clone(true);
    const paintUniform = { value: new THREE.Color("#ffffff") };
    object.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const src = o.material as THREE.MeshPhysicalMaterial;
      if (src.name === "Glass") {
        o.material = new THREE.MeshPhysicalMaterial({
          color: "#06080c",
          metalness: 0.9,
          roughness: 0.04,
          transparent: true,
          opacity: 0.6,
        });
        return;
      }
      const m = src.clone();
      // The model's paint (with racing decals) lives in one area of its texture: repaint that area flat.
      m.onBeforeCompile = (shader) => {
        shader.uniforms["uPaint"] = paintUniform;
        shader.fragmentShader =
          "uniform vec3 uPaint;\n" +
          shader.fragmentShader.replace(
            "#include <map_fragment>",
            "#include <map_fragment>\nif (vMapUv.x > 0.5 || (vMapUv.x > 0.25 && vMapUv.y < 0.25)) diffuseColor.rgb = uPaint;",
          );
      };
      m.customProgramCacheKey = () => "showroom-paint";
      o.material = m;
    });
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const k = CAR_LENGTH / Math.max(size.x, size.z);
    object.scale.multiplyScalar(k);
    object.position.set(-center.x * k, -box.min.y * k, -center.z * k);
    return { object, paintUniform, W: size.x * k, H: size.y * k, L: size.z * k };
  }, [scene]);

  useEffect(() => {
    car.paintUniform.value.set(paint);
  }, [car, paint]);

  const pins: Record<Hotspot["id"], [number, number, number]> = {
    fuel: [car.W / 2, car.H * 0.6, -car.L * 0.26],
    trunk: [0, car.H * 0.78, -car.L * 0.42],
    insurance: [0, car.H + 0.18, -car.L * 0.05],
    deposit: [0, car.H * 0.72, car.L * 0.32],
  };

  return (
    <group rotation={[0, Math.PI / 2, 0]}>
      <primitive object={car.object} />
      {hotspots.map((spot) => (
        <HotspotPin
          key={spot.id}
          position={pins[spot.id]}
          spot={spot}
          active={activeSpot === spot.id}
          onToggle={() => onSpot(activeSpot === spot.id ? null : spot.id)}
        />
      ))}
    </group>
  );
}

function Rig({ distance, onReady }: { distance: number; onReady: () => void }) {
  const { camera, gl } = useThree();
  const done = useRef(false);
  const v = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    // Let the page scroll vertically on touch; horizontal drags still rotate the car.
    gl.domElement.style.touchAction = "pan-y";
  }, [gl]);
  useFrame(() => {
    v.copy(camera.position).sub(TARGET);
    const d = v.length();
    if (Math.abs(d - distance) > 0.01) {
      v.setLength(THREE.MathUtils.lerp(d, distance, 0.08));
      camera.position.copy(TARGET).add(v);
    }
    if (!done.current) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

export default function ShowroomScene({
  paint,
  hotspots,
  spinning,
  distance,
  active,
  lite,
}: {
  paint: string;
  hotspots: Hotspot[];
  spinning: boolean;
  distance: number;
  /** False while the stage is off screen: rendering stops so scrolling stays smooth. */
  active: boolean;
  /** Phones: lower resolution and no mirror floor (it renders the scene a second time). */
  lite: boolean;
}) {
  const [ready, setReady] = useState(false);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);

  return (
    <div className="absolute inset-0" data-scene-ready={ready ? "" : undefined}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={lite ? [1, 1.25] : [1, 1.6]}
        camera={{ position: [5.6, 2.3, 6.4], fov: 30 }}
        gl={{ antialias: !lite, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#09090b"]} />
        <fog attach="fog" args={["#09090b", 12, 26]} />
        <ambientLight intensity={0.25} />
        <spotLight position={[4, 7, 4]} angle={0.5} penumbra={1} intensity={140} color="#ffffff" />
        <spotLight position={[-6, 3.5, -5]} angle={0.6} penumbra={1} intensity={55} color="#ff6a10" />
        <spotLight position={[6, 2.5, -6]} angle={0.6} penumbra={1} intensity={60} color="#9fb4ff" />
        <Environment resolution={lite ? 128 : 256}>
          <Lightformer intensity={2.2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[9, 3, 1]} />
          <Lightformer intensity={1.4} position={[-6, 1.5, 0]} rotation-y={Math.PI / 2} scale={[12, 0.7, 1]} />
          <Lightformer intensity={1.4} position={[6, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[12, 0.7, 1]} />
          <Lightformer intensity={1.6} color="#ff7a1a" position={[0, 2, -7]} scale={[10, 1, 1]} />
          <Lightformer intensity={0.8} position={[0, 2, 7]} rotation-y={Math.PI} scale={[10, 1.5, 1]} />
        </Environment>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <circleGeometry args={[30, 64]} />
          {lite ? (
            <meshStandardMaterial color="#0d0d11" metalness={0.6} roughness={0.55} />
          ) : (
            <MeshReflectorMaterial
              blur={[320, 90]}
              resolution={512}
              mixBlur={1}
              mixStrength={14}
              roughness={0.85}
              depthScale={1}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#0d0d11"
              metalness={0.6}
              mirror={0.5}
            />
          )}
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[3.35, 3.4, 128]} />
          <meshBasicMaterial color="#ff6a10" toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
          <ringGeometry args={[3.9, 3.91, 128]} />
          <meshBasicMaterial color="#3a3a44" toneMapped={false} />
        </mesh>

        <Suspense fallback={null}>
          <Car paint={paint} hotspots={hotspots} activeSpot={activeSpot} onSpot={setActiveSpot} />
        </Suspense>
        <ContactShadows position={[0, 0.006, 0]} opacity={0.75} scale={9} blur={2.4} far={2} frames={ready ? 1 : Infinity} />

        <OrbitControls
          makeDefault
          target={TARGET}
          enablePan={false}
          enableZoom={false}
          enableDamping
          minPolarAngle={0.95}
          maxPolarAngle={1.5}
          autoRotate={spinning && activeSpot === null}
          autoRotateSpeed={0.9}
        />
        <Rig distance={distance} onReady={() => setReady(true)} />
      </Canvas>
    </div>
  );
}
