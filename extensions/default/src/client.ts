// src/client/ThreeScene.tsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import Stats from 'three/examples/jsm/libs/stats.module';

const PLYViewer = () => {
    const meshRef = useRef<THREE.Mesh>();

    useEffect(() => {
        // Scene setup
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        // Camera setup
        const camera = new THREE.PerspectiveCamera(15, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.y = -20;

        // Renderer setup
        const renderer = new THREE.WebGLRenderer();
        renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(renderer.domElement);

        // Controls setup
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // Stats setup
        // const stats = new Stats();
        // document.body.appendChild(stats.dom);

        // Lights setup
        const light = new THREE.SpotLight();
        light.position.set(20, 20, 20);
        scene.add(light);

        // Additional ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff); // soft white light
        scene.add(ambientLight);

        // Load Texture
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
          'texture.png', // Replace with your texture path
          (texture) => {
              // Load PLY model
              const loader = new PLYLoader();
              loader.load(
                'mesh.ply',
                (geometry) => {
                    geometry.computeVertexNormals();

                    // Create material with texture
                    const material = new THREE.MeshStandardMaterial({ map: texture });

                    const mesh = new THREE.Mesh(geometry, material);
                    mesh.rotateX(-Math.PI / 2);
                    meshRef.current = mesh;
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
              console.error('An error occurred loading the texture', error);
          }
        );

        // Resize listener
        // const handleResize = () => {
        //     camera.aspect = window.innerWidth / window.innerHeight;
        //     camera.updateProjectionMatrix();
        //     renderer.setSize(window.innerWidth, window.innerHeight);
        // };
        // window.addEventListener('resize', handleResize, false);

        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
            //stats.update();
        };
        animate();

        // Cleanup
        return () => {
            if (meshRef.current) scene.remove(meshRef.current);
            document.body.removeChild(renderer.domElement);
            //document.body.removeChild(stats.dom);
            //window.removeEventListener('resize', handleResize);
        };
    }, []);

    return null;
};

export default PLYViewer;
