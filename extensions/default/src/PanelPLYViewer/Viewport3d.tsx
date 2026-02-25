import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import { DisplaySetService, ViewportGridService } from '@ohif/core';

// Points with their corresponding image indices
const FIXED_POINTS = [
  {
    id: 0,
    position: {x: 125.2110476154118, y: 278.53069775673197, z: 34.7262397248563},
    imageIndex: 4 // Replace with actual image index
  },
  // {
  //   id: 2,
  //   position: {x: -89.02505924033424, y: 424.7767112324523, z: 41.46642716816794},
  //   imageIndex: 1
  // },
  // {
  //   id: 3,
  //   position: {x: 101.49085348163517, y: 455.7493928022267, z: -148.02457851447554},
  //   imageIndex: 2
  // },
  // {
  //   id: 4,
  //   position: {x: -65.20975076378343, y: 247.4259310592487, z: -177.50966316741165},
  //   imageIndex: 3
  // }
];

interface LeftPLYLoaderProps {
  commandsManager: any;
  servicesManager: any;
  onHide: () => void;
  mode: 'FULL' | 'PARTIAL' | 'HIDDEN';
}

const Viewport3d: React.FC<LeftPLYLoaderProps> = ({ commandsManager, servicesManager, onHide, mode }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const meshRef = useRef<THREE.Mesh>();
  const controlsRef = useRef<OrbitControls>();
  const spheresRef = useRef<THREE.Mesh[]>([]);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const initialCameraQuaternionRef = useRef<THREE.Quaternion>(new THREE.Quaternion());
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Function to add sphere at a point
  const addSphereAtPoint = (scene: THREE.Scene, point: typeof FIXED_POINTS[0]) => {
    const sphereGeometry = new THREE.SphereGeometry(5, 32, 32);
    const sphereMaterial = new THREE.MeshBasicMaterial({
      color: 0xff0000,
      userData: { pointId: point.id, imageIndex: point.imageIndex }
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphere.position.set(point.position.x, point.position.y, point.position.z);
    sphere.userData = { pointId: point.id, imageIndex: point.imageIndex };
    scene.add(sphere);
    spheresRef.current.push(sphere);
    return sphere;
  };

  useEffect(() => {
    const updateDimensions = () => {
      if (mountRef.current) {
        setDimensions({
          width: mountRef.current.clientWidth,
          height: mountRef.current.clientHeight
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!mountRef.current || dimensions.width === 0 || dimensions.height === 0) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, dimensions.width / dimensions.height, 0.1, 10000);
    const renderer = new THREE.WebGLRenderer();
    renderer.autoClear = false;
    scene.background = new THREE.Color(0x2c3e50);

    renderer.setSize(dimensions.width, dimensions.height);
    mountRef.current.appendChild(renderer.domElement);

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
    mainLight.position.set(1, 1, 1);
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
    fillLight.position.set(-1, -1, -1);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.4);
    rimLight.position.set(0, 0, -1);
    scene.add(rimLight);

    const topLight = new THREE.DirectionalLight(0xffffff, 0.3);
    topLight.position.set(0, 1, 0);
    scene.add(topLight);

    // Handle click events for spheres
    const onClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObjects(spheresRef.current);

      if (intersects.length > 0) {
        const clickedSphere = intersects[0].object;
        const imageIndex = clickedSphere.userData.imageIndex;

        // Highlight clicked sphere
        spheresRef.current.forEach(sphere => {
          (sphere.material as THREE.MeshBasicMaterial).color.setHex(0xff0000);
        });
        (clickedSphere.material as THREE.MeshBasicMaterial).color.setHex(0x00ff00);

        // Jump to corresponding image
        commandsManager.runCommand('jumpToImage', { imageIndex });


        console.log(`Clicked point ${clickedSphere.userData.pointId}, jumping to image ${imageIndex}`);

        //run(imageIndex);
      }
    };

    const run = (imageIndex) => {
      commandsManager.runCommand('incrementActiveViewport')
      commandsManager.runCommand('jumpToImage1', { imageIndex});
      console.log(` jumping to image ${imageIndex}`);
    }

    const loader = new PLYLoader();
    loader.load(
      'http://localhost:5000/new_mesh.ply',
      (geometry) => {
        geometry.computeVertexNormals();

        const material = new THREE.MeshStandardMaterial({
          color: 0xD3D3D3,
          flatShading: true,
          metalness: 0.1,
          roughness: 0.7,
          side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(geometry, material);
        geometry.computeBoundingBox();
        const center = new THREE.Vector3();
        geometry.boundingBox.getCenter(center);
        geometry.translate(-center.x, -center.y, -center.z);
        mesh.rotation.x = THREE.MathUtils.degToRad(225);
        mesh.rotation.y = Math.PI;

        scene.add(mesh);
        meshRef.current = mesh;

        // Add spheres for all fixed points
        spheresRef.current = []; // Clear existing spheres
        FIXED_POINTS.forEach(point => addSphereAtPoint(scene, point));
      },
      (xhr) => {
        console.log(`${(xhr.loaded / xhr.total) * 100}% loaded`);
      },
      (error) => {
        console.error('An error happened', error);
      }
    );

    camera.position.set(0, 0, 1500);
    camera.lookAt(0, 0, 0);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.minPolarAngle = Math.PI / 2;
    controls.maxPolarAngle = Math.PI / 2;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enableDamping = true;
    controls.dampingFactor = 0.25;

    renderer.domElement.addEventListener('click', onClick);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;
    initialCameraQuaternionRef.current.copy(camera.quaternion);

    const calculateRotationAngle = () => {
      const currentQuaternion = camera.quaternion.clone();
      const relativeQuaternion = initialCameraQuaternionRef.current.clone().multiply(currentQuaternion.invert());
      const euler = new THREE.Euler().setFromQuaternion(relativeQuaternion, 'YXZ');
      let angle = THREE.MathUtils.radToDeg(euler.y);
      if (angle < 0) angle += 360;
      return angle;
    };

    const changeStackIndex = (rotationAngle: number) => {
      const stackIndex = Math.abs(47 - Math.floor(rotationAngle / 7.5));
      commandsManager.runCommand('jumpToImage', { imageIndex: stackIndex });
    };

    const onRotationEnd = () => {
      const rotationAngle = calculateRotationAngle();
      changeStackIndex(rotationAngle);
    };

    controls.addEventListener('end', onRotationEnd);

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      renderer.domElement.removeEventListener('click', onClick);
      mountRef.current?.removeChild(renderer.domElement);
      controls.removeEventListener('end', onRotationEnd);
      controls.dispose();
    };
  }, [dimensions, commandsManager]);

  useEffect(() => {
    if (rendererRef.current && mountRef.current) {
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      rendererRef.current.setSize(width, height);
      if (cameraRef.current) {
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
      }
    }
  }, [mode]);

  return (
    <div className="relative" style={{ width: '100%', height: '100%' }}>
      <button
        className="absolute top-2 left-2 z-20 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        onClick={onHide}
      >
        {mode === 'FULL' ? 'Shrink' : 'Hide'}
      </button>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};

export default Viewport3d;