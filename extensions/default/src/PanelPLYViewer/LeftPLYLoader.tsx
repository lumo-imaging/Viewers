import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import { DisplaySetService, ViewportGridService } from '@ohif/core';

interface LeftPLYLoaderProps {
    commandsManager: any;
    servicesManager: any;
    cameraPosition: THREE.Vector3;
    zoom: number;
    onCameraMove: (position: THREE.Vector3) => void;
    onZoomChange: (zoom: number) => void;
  onHide: () => void;
}

const LeftPLYLoader: React.FC<LeftPLYLoaderProps> = ({ commandsManager,servicesManager, cameraPosition, zoom, onCameraMove, onZoomChange,onHide }) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene>();
    const cameraRef = useRef<THREE.PerspectiveCamera>();
    const rendererRef = useRef<THREE.WebGLRenderer>();
    const meshRef = useRef<THREE.Mesh>();
    const controlsRef = useRef<OrbitControls>();
    const initialCameraQuaternionRef = useRef<THREE.Quaternion>(new THREE.Quaternion());
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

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
        scene.background = new THREE.Color(0x6F8FAF);

        renderer.setSize(dimensions.width, dimensions.height);
        mountRef.current.appendChild(renderer.domElement);


        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
          'http://localhost:5000/jimmy_left.png',
          (texture) => {
              const loader = new PLYLoader();
              loader.load(
                'http://localhost:5000/jimmy_left.ply',
                (geometry) => {
                    geometry.computeVertexNormals();
                    const material = new THREE.MeshBasicMaterial({ map: texture });
                    const mesh = new THREE.Mesh(geometry, material);
                    geometry.computeBoundingBox();
                    const center = new THREE.Vector3();
                    geometry.boundingBox!.getCenter(center);

                    // Translate the geometry to move its center to the origin
                    geometry.translate(-center.x, -center.y, -center.z);
                    mesh.rotation.x = Math.PI;

                    scene.add(mesh);
                    meshRef.current = mesh;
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
        function sceneHasLights(scene) {
            let hasLights = false;
            scene.traverse(function(object) {
                if (object.isLight) {
                    hasLights = true;
                }
            });
            return hasLights;
        }

        if (sceneHasLights(scene)) {
            console.log("The scene has at least one light");
            console.log("The scene has at least one light");
        } else {
            console.log("The scene has no lights");
            console.log("The scene has no lights");
        }


        camera.position.set(0, 0, 1500); // Adjust this value as needed
        camera.lookAt(0, 0, 0);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.25;
        controls.enableZoom = true;

        sceneRef.current = scene;
        cameraRef.current = camera;
        rendererRef.current = renderer;
        controlsRef.current = controls;

        // Store the initial camera quaternion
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
            const stackIndex = Math.abs(111 - Math.floor(rotationAngle / 3.214));
            commandsManager.runCommand('jumpToImage', { imageIndex: stackIndex });
            // const { syncGroupService, viewportGridService, displaySetService, cornerstoneViewportService } =
            //   servicesManager.services;
            // let viewports  = getReconstructableStackViewports(viewportGridService);
            // const viewportArray = [];
            //
            // viewports.forEach((viewport, key) => {
            //     viewport.id = key
            //     viewportArray.push(viewport);
            // });
            //
            // console.log("viewportArray",viewportArray[1].id)
            //
            // commandsManager.runCommand('jumpToImage', { imageIndex: stackIndex, viewport:viewportArray[1] });
        };
        function getReconstructableStackViewports(
          viewportGridService: ViewportGridService,
        ){
            let { viewports } = viewportGridService.getState();
            return viewports;
        }

        const onRotationEnd = () => {
            const rotationAngle = calculateRotationAngle();
            changeStackIndex(rotationAngle);
            console.log(`Current Y Rotation: ${rotationAngle} degrees`);
        };

        controls.addEventListener('end', onRotationEnd);




        const animate = () => {
            requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        return () => {
            mountRef.current?.removeChild(renderer.domElement);
            controls.removeEventListener('end', onRotationEnd);
            controls.dispose();
        };
    }, [dimensions, commandsManager]);

    useEffect(() => {
        if (cameraRef.current) {
            cameraRef.current.position.copy(cameraPosition);
        }
    }, [cameraPosition]);

    useEffect(() => {
        if (cameraRef.current) {
            cameraRef.current.zoom = zoom;
            cameraRef.current.updateProjectionMatrix();
        }
    }, [zoom]);

    useEffect(() => {
        const handleCameraMove = () => {
            if (cameraRef.current) {
                onCameraMove(cameraRef.current.position.clone());
                onZoomChange(cameraRef.current.zoom);
            }
        };

        controlsRef.current?.addEventListener('change', handleCameraMove);

        return () => {
            controlsRef.current?.removeEventListener('change', handleCameraMove);
        };
    }, [onCameraMove, onZoomChange]);

    return (
      <div className="relative" style={{ width: '100%', height: '100%' }}>
          <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
          <button
            onClick={onHide}
            className={`absolute top-2 right-2 px-2 py-1 bg-blue-500 text-white rounded`}
          >
              Hide
          </button>
      </div>
    );
};

export default LeftPLYLoader;