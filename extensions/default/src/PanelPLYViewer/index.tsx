import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import { rotationEventEmitter } from './EventEmitter';

interface PanelPLYViewerProps {
  servicesManager: any;
  viewportComponents: any;
  side: 'left' | 'right';
  onToggle: () => void;
}

const PanelPLYViewer: React.FC<PanelPLYViewerProps> = ({
                                                         servicesManager,
                                                         viewportComponents,
                                                         side,
                                                         onToggle,
                                                       }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [initialCameraQuaternion] = useState(new THREE.Quaternion());
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;
    console.log(width, height);

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x6F8FAF);

    const arrowHelper = new THREE.ArrowHelper(new THREE.Vector3(), new THREE.Vector3(), 0.25, 0xffff00);
    scene.add(arrowHelper);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 1000);
    cameraRef.current = camera;
    const cameraPoseData = {
      rotation: [
        [-0.38589828042561927, -0.04128506461711207, 0.9216170900130438],
        [-0.059838826908578609, 0.9980145906664457, 0.019651758473274169],
        [-0.9205986269589779, -0.04756490572310235, -0.3876025642133925]
      ],
      center: [0.7559840846079742, -1.3272634356259443, 1.2800632747776129]
    };

    const cameraAxisX = new THREE.Vector3(cameraPoseData.rotation[0][0], cameraPoseData.rotation[0][1], cameraPoseData.rotation[0][2]);
    const cameraAxisY = new THREE.Vector3(cameraPoseData.rotation[1][0], cameraPoseData.rotation[1][1], cameraPoseData.rotation[1][2]);
    const cameraAxisZ = new THREE.Vector3(cameraPoseData.rotation[2][0], cameraPoseData.rotation[2][1], cameraPoseData.rotation[2][2]);
    const cameraCenter = new THREE.Vector3(cameraPoseData.center[0], cameraPoseData.center[1], cameraPoseData.center[2]);

    camera.position.set(cameraCenter.x + 1, cameraCenter.y + 0.8, cameraCenter.z);

    const focalPoint = new THREE.Vector3();
    focalPoint.copy(cameraCenter);
    focalPoint.add(new THREE.Vector3(cameraAxisZ.x, cameraAxisZ.y, cameraAxisZ.z).multiplyScalar(1));
    camera.lookAt(focalPoint);
    camera.up.set(-cameraAxisY.x, -cameraAxisY.y, -cameraAxisY.z);

    const h = window.innerHeight;
    const fy = 833.3112;
    const angle = 180 / Math.PI * 2 * Math.atan2(h / 2, fy);
    camera.fov = angle;
    camera.updateProjectionMatrix();

    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(width, height);
    mountRef.current?.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    const light = new THREE.SpotLight();
    light.position.set(20, 20, 20);
    scene.add(light);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      'http://localhost:5000/texture.png',
      (texture) => {
        const loader = new PLYLoader();
        loader.load(
          'http://localhost:5000/mesh.ply',
          (geometry) => {
            geometry.computeVertexNormals();
            const material = new THREE.MeshBasicMaterial({ map: texture });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(0, 1, -1);
            scene.add(mesh);
          },
          (xhr) => {
            console.log(`${(xhr.loaded / xhr.total) * 100}% loaded`);
          },
          (error) => {
            console.error('An error happened', error);
          }
        );
      },
      undefined,
      (error) => {
        console.error('An error happened while loading the texture', error);
      }
    );

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let currentDot = null;

    function onMouseClick(event: MouseEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        const intersectPoint = intersects[0].point;

        if (currentDot) {
          scene.remove(currentDot);
          currentDot.geometry.dispose();
          currentDot.material.dispose();
          currentDot = null;
        }

        const dotGeometry = new THREE.SphereGeometry(0.01, 32, 32);
        const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const dot = new THREE.Mesh(dotGeometry, dotMaterial);

        dot.position.copy(intersectPoint);

        scene.add(dot);
        currentDot = dot;
      }
    }

    renderer.domElement.addEventListener('click', onMouseClick);

    initialCameraQuaternion.copy(camera.quaternion);

    const calculateRotationAngle = () => {
      const currentQuaternion = camera.quaternion.clone();
      const relativeQuaternion = initialCameraQuaternion.clone().multiply(currentQuaternion.invert());
      const euler = new THREE.Euler().setFromQuaternion(relativeQuaternion, 'YXZ');
      let angle = THREE.MathUtils.radToDeg(euler.y);
      if (angle < 0) angle += 360;
      return angle;
    };

    const onRotationEnd = () => {
      const rotationAngle = calculateRotationAngle();
      rotationEventEmitter.emit('rotationChange', rotationAngle);
      console.log(`Current Y Rotation: ${rotationAngle} degrees`);
    };

    controls.addEventListener('end', onRotationEnd);

    const handleRotationChange = (rotation: number) => {
      if (controlsRef.current && cameraRef.current) {
        const euler = new THREE.Euler(0, THREE.MathUtils.degToRad(rotation), 0);
        const quaternion = new THREE.Quaternion().setFromEuler(euler);
        cameraRef.current.quaternion.copy(quaternion);
        controlsRef.current.update();
      }
    };

    rotationEventEmitter.on('rotationChange', handleRotationChange);

    const handleResize = () => {
      if (!mountRef.current) return;
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      mountRef.current?.removeChild(renderer.domElement);
      renderer.domElement.removeEventListener('click', onMouseClick);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('end', onRotationEnd);
      rotationEventEmitter.off('rotationChange', handleRotationChange);
      renderer.dispose();
      scene.clear();
    };
  }, [servicesManager, viewportComponents]);

  return (
    <div className="relative" style={{ width: '100%', height: '100%' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      <button
        onClick={onToggle}
        className={`absolute top-2 ${side === 'left' ? 'left-2' : 'right-2'} px-2 py-1 bg-blue-500 text-white rounded`}
      >
        Hide
      </button>
    </div>
  );
};

export default PanelPLYViewer;