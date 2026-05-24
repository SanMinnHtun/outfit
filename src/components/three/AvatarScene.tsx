'use client';

import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei';
import { AvatarScale } from '@/engine/avatarScaler';
import { OutfitRecommendation } from '@/context/types';
import * as THREE from 'three';

interface AvatarSceneProps {
  avatarScale: AvatarScale;
  gender: 'male' | 'female';
  outfit?: OutfitRecommendation | null;
}

interface AvatarModelProps {
  scale: AvatarScale;
  gender: 'male' | 'female';
  outfit?: OutfitRecommendation | null;
  autoRotate: boolean;
}

function HumanAvatar({ scale, gender, outfit, autoRotate }: AvatarModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const isFemale = gender === 'female';
  const topColor = outfit?.top.colorHex ?? scale.torsoColor;
  const topAccent = outfit?.top.secondaryColorHex ?? '#d2b15c';
  const bottomColor = outfit?.bottom.colorHex ?? scale.pantsColor;
  const shoeColor = outfit?.shoes.colorHex ?? scale.shoesColor;
  const shoeAccent = outfit?.shoes.secondaryColorHex ?? '#f0ede6';
  const topFit = outfit?.top.fit ?? 'regular';
  const bottomFit = outfit?.bottom.fit ?? 'regular';
  const skin = scale.skinTone;
  const hair = scale.hairColor;
  const hairStyle = scale.avatarProfile?.hairStyle ?? (isFemale ? 'long-layered' : 'short-textured');
  const faceShape = scale.avatarProfile?.faceShape ?? 'oval';

  useFrame((state) => {
    if (!groupRef.current) return;
    const breath = Math.sin(state.clock.elapsedTime * 1.6) * 0.012;
    groupRef.current.position.y = -1.76 + breath;
    groupRef.current.rotation.y = autoRotate
      ? state.clock.elapsedTime * 0.18
      : Math.sin(state.clock.elapsedTime * 0.35) * 0.035;
  });

  const shoulder = scale.shoulderWidth;
  const chest = scale.chestWidth;
  const waist = scale.waistWidth;
  const hip = scale.hipWidth;
  const oversized = topFit === 'oversized' ? 0.16 : topFit === 'slim' ? -0.05 : 0.04;
  const pantVolume = bottomFit === 'oversized' ? 0.08 : bottomFit === 'slim' ? -0.03 : 0.02;

  return (
    <group ref={groupRef} scale={scale.overallScale} position={[0, -1.76, 0]}>
      <BodyCore scale={scale} skin={skin} isFemale={isFemale} />

      <TorsoGarment
        color={topColor}
        accent={topAccent}
        shoulder={shoulder + oversized}
        chest={chest + oversized * 0.7}
        waist={waist + oversized}
        fit={topFit}
      />

      <Head
        skin={skin}
        hair={hair}
        faceShape={faceShape}
        hairStyle={hairStyle}
        headScale={scale.headScale}
        isFemale={isFemale}
      />

      <Arms
        skin={skin}
        sleeveColor={topColor}
        shoulder={shoulder + oversized}
        armLength={scale.armLength}
        fit={topFit}
      />

      <Legs
        color={bottomColor}
        skin={skin}
        shoeColor={shoeColor}
        shoeAccent={shoeAccent}
        hip={hip}
        pantVolume={pantVolume}
        legLength={scale.legLength}
      />

      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.74, 128]} />
        <meshStandardMaterial color="#d7b75d" transparent opacity={0.28} metalness={0.6} roughness={0.25} />
      </mesh>
    </group>
  );
}

function BodyCore({ scale, skin, isFemale }: { scale: AvatarScale; skin: string; isFemale: boolean }) {
  return (
    <>
      <mesh position={[0, 2.25, -0.035]} scale={[scale.chestWidth * 0.42, 0.72, 0.26]}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshPhysicalMaterial color={skin} roughness={0.64} sheen={0.18} sheenRoughness={0.9} />
      </mesh>
      <mesh position={[0, 1.54, -0.02]} scale={[scale.hipWidth * 0.36, 0.28, 0.25]}>
        <sphereGeometry args={[1, 40, 24]} />
        <meshPhysicalMaterial color={skin} roughness={0.68} sheen={0.12} />
      </mesh>
      {isFemale && (
        <>
          <mesh position={[-0.14, 2.33, 0.17]} scale={[0.16, 0.18, 0.09]}>
            <sphereGeometry args={[1, 32, 16]} />
            <meshPhysicalMaterial color={skin} roughness={0.68} />
          </mesh>
          <mesh position={[0.14, 2.33, 0.17]} scale={[0.16, 0.18, 0.09]}>
            <sphereGeometry args={[1, 32, 16]} />
            <meshPhysicalMaterial color={skin} roughness={0.68} />
          </mesh>
        </>
      )}
      <mesh position={[0, 2.95, 0]} scale={[0.14, scale.neckLength, 0.12]}>
        <cylinderGeometry args={[0.72, 0.86, 1, 32]} />
        <meshPhysicalMaterial color={skin} roughness={0.62} />
      </mesh>
    </>
  );
}

function TorsoGarment({
  color,
  accent,
  shoulder,
  chest,
  waist,
  fit,
}: {
  color: string;
  accent: string;
  shoulder: number;
  chest: number;
  waist: number;
  fit: string;
}) {
  const length = fit === 'oversized' ? 1.28 : 1.08;
  const y = fit === 'oversized' ? 2.15 : 2.22;

  return (
    <group>
      <mesh position={[0, y, 0.02]} scale={[1, length, 1]}>
        <cylinderGeometry args={[shoulder * 0.33, waist * 0.39, 1, 56, 6]} />
        <meshPhysicalMaterial color={color} roughness={0.82} metalness={0.02} clearcoat={0.08} />
      </mesh>
      <mesh position={[0, y + 0.14, 0.245]} scale={[chest * 0.28, 0.26, 0.025]}>
        <sphereGeometry args={[1, 32, 12]} />
        <meshStandardMaterial color={accent} transparent opacity={0.2} roughness={0.8} />
      </mesh>
      {fit === 'oversized' && (
        <mesh position={[0, 1.62, 0.02]} scale={[waist * 0.48, 0.12, 0.28]}>
          <sphereGeometry args={[1, 48, 12]} />
          <meshStandardMaterial color={color} roughness={0.86} />
        </mesh>
      )}
    </group>
  );
}

function Head({
  skin,
  hair,
  faceShape,
  hairStyle,
  headScale,
  isFemale,
}: {
  skin: string;
  hair: string;
  faceShape: string;
  hairStyle: string;
  headScale: [number, number, number];
  isFemale: boolean;
}) {
  const jawWidth = faceShape === 'square' ? 0.34 : faceShape === 'heart' ? 0.24 : 0.28;
  const cheekWidth = faceShape === 'round' ? 0.39 : 0.34;

  return (
    <group position={[0, 3.34, 0]} scale={headScale}>
      <mesh position={[0, 0.02, 0]} scale={[0.38, 0.48, 0.34]}>
        <sphereGeometry args={[1, 64, 48]} />
        <meshPhysicalMaterial color={skin} roughness={0.58} sheen={0.22} sheenRoughness={0.72} />
      </mesh>
      <mesh position={[0, -0.2, 0.04]} scale={[jawWidth, 0.22, 0.28]}>
        <sphereGeometry args={[1, 48, 20]} />
        <meshPhysicalMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[-cheekWidth * 0.55, -0.02, 0.22]} scale={[0.1, 0.08, 0.055]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#dba17f" transparent opacity={0.28} roughness={0.8} />
      </mesh>
      <mesh position={[cheekWidth * 0.55, -0.02, 0.22]} scale={[0.1, 0.08, 0.055]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#dba17f" transparent opacity={0.28} roughness={0.8} />
      </mesh>

      <Hair color={hair} style={hairStyle} isFemale={isFemale} />
      <FaceDetails skin={skin} hair={hair} />
      <Ears skin={skin} />
    </group>
  );
}

function FaceDetails({ skin, hair }: { skin: string; hair: string }) {
  return (
    <group>
      <mesh position={[-0.13, 0.04, 0.315]} scale={[0.062, 0.034, 0.02]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#f7f0e8" roughness={0.24} />
      </mesh>
      <mesh position={[0.13, 0.04, 0.315]} scale={[0.062, 0.034, 0.02]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#f7f0e8" roughness={0.24} />
      </mesh>
      <mesh position={[-0.13, 0.04, 0.336]} scale={[0.025, 0.025, 0.012]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshPhysicalMaterial color="#23201d" roughness={0.18} clearcoat={0.55} />
      </mesh>
      <mesh position={[0.13, 0.04, 0.336]} scale={[0.025, 0.025, 0.012]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshPhysicalMaterial color="#23201d" roughness={0.18} clearcoat={0.55} />
      </mesh>
      <mesh position={[-0.13, 0.103, 0.323]} rotation={[0, 0, -0.12]} scale={[0.085, 0.012, 0.012]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={hair} roughness={0.76} />
      </mesh>
      <mesh position={[0.13, 0.103, 0.323]} rotation={[0, 0, 0.12]} scale={[0.085, 0.012, 0.012]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={hair} roughness={0.76} />
      </mesh>
      <mesh position={[0, -0.05, 0.35]} rotation={[Math.PI / 2, 0, 0]} scale={[0.055, 0.08, 0.12]}>
        <coneGeometry args={[1, 1, 28]} />
        <meshPhysicalMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.2, 0.34]} scale={[0.12, 0.026, 0.018]}>
        <sphereGeometry args={[1, 32, 12]} />
        <meshPhysicalMaterial color="#a65f57" roughness={0.54} sheen={0.18} />
      </mesh>
      <mesh position={[0, -0.235, 0.335]} scale={[0.095, 0.02, 0.015]}>
        <sphereGeometry args={[1, 32, 12]} />
        <meshPhysicalMaterial color="#814843" roughness={0.58} />
      </mesh>
    </group>
  );
}

function Hair({ color, style, isFemale }: { color: string; style: string; isFemale: boolean }) {
  const long = style === 'long-layered';
  const bob = style === 'soft-bob';

  return (
    <group>
      <mesh position={[0, 0.16, -0.02]} scale={[0.405, 0.34, 0.36]}>
        <sphereGeometry args={[1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
        <meshPhysicalMaterial color={color} roughness={0.72} anisotropy={0.6} clearcoat={0.22} />
      </mesh>
      <mesh position={[-0.18, 0.08, 0.22]} rotation={[0.25, 0.05, 0.2]} scale={[0.075, 0.25, 0.05]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
      <mesh position={[0.16, 0.09, 0.23]} rotation={[0.18, -0.05, -0.16]} scale={[0.065, 0.22, 0.045]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
      {(long || bob) && (
        <>
          <mesh position={[-0.32, -0.18, -0.08]} rotation={[0.08, 0, -0.16]} scale={[0.12, long ? 0.58 : 0.36, 0.1]}>
            <sphereGeometry args={[1, 32, 18]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh position={[0.32, -0.18, -0.08]} rotation={[0.08, 0, 0.16]} scale={[0.12, long ? 0.58 : 0.36, 0.1]}>
            <sphereGeometry args={[1, 32, 18]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.18, -0.26]} scale={[0.34, long ? 0.52 : 0.3, 0.12]}>
            <sphereGeometry args={[1, 32, 18]} />
            <meshStandardMaterial color={color} roughness={0.82} />
          </mesh>
        </>
      )}
      {!isFemale && style === 'side-part' && (
        <mesh position={[-0.08, 0.24, 0.19]} rotation={[0.25, -0.38, 0.12]} scale={[0.18, 0.06, 0.04]}>
          <sphereGeometry args={[1, 24, 12]} />
          <meshStandardMaterial color="#3a2b22" roughness={0.7} />
        </mesh>
      )}
    </group>
  );
}

function Ears({ skin }: { skin: string }) {
  return (
    <>
      <mesh position={[-0.38, -0.02, 0.02]} rotation={[0.1, 0.12, 0]} scale={[0.045, 0.105, 0.03]}>
        <sphereGeometry args={[1, 24, 14]} />
        <meshPhysicalMaterial color={skin} roughness={0.62} />
      </mesh>
      <mesh position={[0.38, -0.02, 0.02]} rotation={[0.1, -0.12, 0]} scale={[0.045, 0.105, 0.03]}>
        <sphereGeometry args={[1, 24, 14]} />
        <meshPhysicalMaterial color={skin} roughness={0.62} />
      </mesh>
    </>
  );
}

function Arms({
  skin,
  sleeveColor,
  shoulder,
  armLength,
  fit,
}: {
  skin: string;
  sleeveColor: string;
  shoulder: number;
  armLength: number;
  fit: string;
}) {
  const sleeveLength = fit === 'oversized' ? 0.52 : 0.38;

  return (
    <>
      <Arm side={-1} skin={skin} sleeveColor={sleeveColor} shoulder={shoulder} armLength={armLength} sleeveLength={sleeveLength} />
      <Arm side={1} skin={skin} sleeveColor={sleeveColor} shoulder={shoulder} armLength={armLength} sleeveLength={sleeveLength} />
    </>
  );
}

function Arm({
  side,
  skin,
  sleeveColor,
  shoulder,
  armLength,
  sleeveLength,
}: {
  side: -1 | 1;
  skin: string;
  sleeveColor: string;
  shoulder: number;
  armLength: number;
  sleeveLength: number;
}) {
  return (
    <group position={[side * shoulder * 0.38, 2.58, 0]} rotation={[0, 0, side * 0.12]}>
      <mesh position={[side * 0.08, -0.22, 0]} rotation={[0, 0, side * 0.16]} scale={[0.1, sleeveLength, 0.1]}>
        <cylinderGeometry args={[0.9, 0.76, 1, 28]} />
        <meshPhysicalMaterial color={sleeveColor} roughness={0.84} />
      </mesh>
      <mesh position={[side * 0.15, -0.68, 0.015]} rotation={[0, 0, side * 0.08]} scale={[0.075, armLength * 0.38, 0.066]}>
        <cylinderGeometry args={[0.88, 0.7, 1, 28]} />
        <meshPhysicalMaterial color={skin} roughness={0.62} sheen={0.12} />
      </mesh>
      <mesh position={[side * 0.18, -1.08, 0.04]} scale={[0.085, 0.11, 0.045]}>
        <sphereGeometry args={[1, 24, 14]} />
        <meshPhysicalMaterial color={skin} roughness={0.65} />
      </mesh>
      {[0, 1, 2, 3].map((finger) => (
        <mesh key={finger} position={[side * (0.15 + finger * 0.016), -1.17, 0.055]} rotation={[0.1, 0, side * 0.08]} scale={[0.012, 0.055, 0.011]}>
          <cylinderGeometry args={[1, 0.8, 1, 10]} />
          <meshStandardMaterial color={skin} roughness={0.68} />
        </mesh>
      ))}
    </group>
  );
}

function Legs({
  color,
  skin,
  shoeColor,
  shoeAccent,
  hip,
  pantVolume,
  legLength,
}: {
  color: string;
  skin: string;
  shoeColor: string;
  shoeAccent: string;
  hip: number;
  pantVolume: number;
  legLength: number;
}) {
  return (
    <>
      <Leg side={-1} color={color} skin={skin} shoeColor={shoeColor} shoeAccent={shoeAccent} hip={hip} pantVolume={pantVolume} legLength={legLength} />
      <Leg side={1} color={color} skin={skin} shoeColor={shoeColor} shoeAccent={shoeAccent} hip={hip} pantVolume={pantVolume} legLength={legLength} />
    </>
  );
}

function Leg({
  side,
  color,
  skin,
  shoeColor,
  shoeAccent,
  hip,
  pantVolume,
  legLength,
}: {
  side: -1 | 1;
  color: string;
  skin: string;
  shoeColor: string;
  shoeAccent: string;
  hip: number;
  pantVolume: number;
  legLength: number;
}) {
  const x = side * hip * 0.16;

  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 1.02, 0]} scale={[0.14 + pantVolume, legLength * 0.52, 0.13 + pantVolume * 0.5]}>
        <cylinderGeometry args={[0.95, 0.72, 1, 36]} />
        <meshPhysicalMaterial color={color} roughness={0.8} metalness={0.01} />
      </mesh>
      <mesh position={[0, 0.5, 0.01]} scale={[0.11 + pantVolume * 0.6, legLength * 0.42, 0.105 + pantVolume * 0.4]}>
        <cylinderGeometry args={[0.9, 0.62, 1, 36]} />
        <meshPhysicalMaterial color={color} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.22, 0.08]} scale={[0.09, 0.1, 0.08]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color={skin} transparent opacity={0.18} roughness={0.8} />
      </mesh>
      <group position={[side * 0.015, 0.07, 0.12]} rotation={[0, side * 0.03, 0]}>
        <RoundedBox args={[0.28, 0.13, 0.48]} radius={0.04} smoothness={5}>
          <meshPhysicalMaterial color={shoeColor} roughness={0.5} metalness={0.04} clearcoat={0.2} />
        </RoundedBox>
        <mesh position={[0, 0.075, 0.11]} scale={[0.12, 0.018, 0.16]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={shoeAccent} roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.34} color="#f3eadb" />
      <directionalLight position={[4.5, 5.5, 4]} intensity={1.7} color="#fff2dc" castShadow shadow-mapSize={[1024, 1024]} />
      <spotLight position={[-3.8, 4.2, 3]} angle={0.38} penumbra={0.75} intensity={1.1} color="#f4c766" />
      <spotLight position={[3.2, 3.1, -3.5]} angle={0.45} penumbra={0.85} intensity={0.9} color="#7fb3c8" />
      <pointLight position={[0, 2.8, 2.4]} intensity={0.38} color="#fff7ed" />
    </>
  );
}

function StudioSet() {
  return (
    <group>
      <mesh position={[0, -1.82, -0.34]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 96]} />
        <meshStandardMaterial color="#101012" roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.6, -1.8]} scale={[6, 4.5, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#09090b" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, -1.81, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.12, 128]} />
        <meshBasicMaterial color="#c9a84c" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

function SmoothCamera({ distance }: { distance: number }) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(0, 0.35, 0), []);
  const desired = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const direction = camera.position.clone().sub(target).normalize();
    desired.copy(target).add(direction.multiplyScalar(distance));
    camera.position.lerp(desired, 0.08);
  });

  return null;
}

function SceneControls({
  autoRotate,
  onAutoRotate,
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  autoRotate: boolean;
  onAutoRotate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}) {
  const controls = [
    {
      label: autoRotate ? 'Pause rotation' : 'Start 360 rotation',
      onClick: onAutoRotate,
      icon: (
        <path d="M4 12a8 8 0 0113.66-5.66M20 12a8 8 0 01-13.66 5.66M17.66 6.34H13M6.34 17.66H11" />
      ),
    },
    {
      label: 'Zoom in',
      onClick: onZoomIn,
      icon: <path d="M12 5v14M5 12h14" />,
    },
    {
      label: 'Zoom out',
      onClick: onZoomOut,
      icon: <path d="M5 12h14" />,
    },
    {
      label: 'Reset camera',
      onClick: onReset,
      icon: <path d="M4 4v6h6M20 20v-6h-6M5 19A9 9 0 0119 5" />,
    },
  ];

  return (
    <div className="absolute right-4 top-4 z-20 flex flex-col gap-2">
      {controls.map((control) => (
        <button
          key={control.label}
          type="button"
          aria-label={control.label}
          title={control.label}
          onClick={control.onClick}
          className="w-10 h-10 rounded-lg border border-white/10 bg-black/45 text-text-secondary backdrop-blur-md hover:text-gold hover:border-gold/40 hover:bg-gold/10 transition-all"
        >
          <svg className="mx-auto" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {control.icon}
          </svg>
        </button>
      ))}
    </div>
  );
}

export default function AvatarScene({ avatarScale, gender, outfit }: AvatarSceneProps) {
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraDistance, setCameraDistance] = useState(4.45);

  const matchConfidence = avatarScale.avatarProfile?.matchConfidence ?? 86;

  return (
    <div className="w-full h-full min-h-[560px] overflow-hidden relative bg-[#08080a]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.35, 4.45], fov: 35 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <color attach="background" args={['#08080a']} />
        <fog attach="fog" args={['#08080a', 5.5, 10]} />
        <SceneLighting />
        <StudioSet />
        <HumanAvatar scale={avatarScale} gender={gender} outfit={outfit} autoRotate={autoRotate} />
        <ContactShadows position={[0, -1.8, 0]} opacity={0.58} scale={3.4} blur={2.6} far={2.2} color="#000000" />
        <SmoothCamera distance={cameraDistance} />
        <OrbitControls
          enableZoom
          enablePan={false}
          minDistance={3.15}
          maxDistance={6.2}
          minPolarAngle={Math.PI / 5.4}
          maxPolarAngle={Math.PI / 1.72}
          target={[0, 0.35, 0]}
          dampingFactor={0.07}
          enableDamping
        />
      </Canvas>

      <SceneControls
        autoRotate={autoRotate}
        onAutoRotate={() => setAutoRotate((value) => !value)}
        onZoomIn={() => setCameraDistance((value) => Math.max(3.15, value - 0.38))}
        onZoomOut={() => setCameraDistance((value) => Math.min(6.2, value + 0.38))}
        onReset={() => {
          setAutoRotate(false);
          setCameraDistance(4.45);
        }}
      />

      <div className="absolute left-4 top-4 z-20 flex items-center gap-3 rounded-lg border border-gold/20 bg-black/45 px-3 py-2 backdrop-blur-md">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-gold opacity-40 animate-ping" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
        </span>
        <span className="text-xs font-semibold text-text-primary">AI Face Match {matchConfidence}%</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
      <div className="absolute left-4 bottom-4 z-20 flex items-center gap-2 text-[11px] text-text-muted">
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1">PBR skin</span>
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1">Studio light</span>
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1">360 view</span>
      </div>
    </div>
  );
}
