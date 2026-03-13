// Three.js 360° Product Viewer
// Handles the 3D rendering of the helmet for user interaction

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('threejs-container');
    const loadingOverlay = document.getElementById('viewer-loading');
    
    if (!container) return; // Exit if not on a page with the viewer

    // 1. Setup Scene, Camera, Renderer
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 5); // Position camera

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // 2. Set up Lighting (Studio Setup for premium look)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
    mainLight.position.set(5, 10, 7);
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xe0f7fa, 0.8);
    fillLight.position.set(-5, 0, -5);
    scene.add(fillLight);

    const blueBacklight = new THREE.PointLight(0x00f0ff, 2, 10);
    blueBacklight.position.set(0, -2, -3);
    scene.add(blueBacklight);

    // 3. Load 3D Model
    // Note: Since we don't have a glTF helmet model file locally, 
    // we will simulate the 3D helmet by creating a beautifully rendered geometry
    // and wrapping it with materials to make it look like a sleek product.
    
    // Create a composite shape resembling a sleek aerodynamic helmet
    const helmetGroup = new THREE.Group();
    
    // Base dome
    const sphereGeometry = new THREE.SphereGeometry(1.5, 64, 64, 0, Math.PI * 2, 0, Math.PI * 0.6);
    const darkMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x111111,
        roughness: 0.2, // low roughness for gloss
        metalness: 0.5,
        envMapIntensity: 1.0
    });
    const domeMesh = new THREE.Mesh(sphereGeometry, darkMaterial);
    
    // Visor
    const visorGeo = new THREE.SphereGeometry(1.52, 32, 32, Math.PI * 0.2, Math.PI * 0.6, 0.2, Math.PI * 0.3);
    const visorMaterial = new THREE.MeshStandardMaterial({
        color: 0x011b2d, // dark blueish tint
        roughness: 0.05,
        metalness: 0.9,
        transparent: true,
        opacity: 0.8
    });
    const visorMesh = new THREE.Mesh(visorGeo, visorMaterial);
    visorMesh.rotation.y = -Math.PI / 2;
    visorMesh.rotation.z = -0.2;
    
    // Add accents
    const accentGeo = new THREE.TorusGeometry(1.51, 0.05, 16, 100, Math.PI);
    const accentMat = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00f0ff,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.8
    });
    const accentMesh = new THREE.Mesh(accentGeo, accentMat);
    accentMesh.rotation.x = Math.PI / 2;
    accentMesh.position.y = -0.5;

    helmetGroup.add(domeMesh);
    helmetGroup.add(visorMesh);
    helmetGroup.add(accentMesh);
    
    // Center the group
    helmetGroup.position.y = 0.5;
    scene.add(helmetGroup);

    // Fade out loading screen immediately since we generated parametrically
    setTimeout(() => {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => loadingOverlay.style.display = 'none', 500);
    }, 500);


    // 4. Set up Controls (OrbitControls for 360 spin)
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // smooth inertia
    controls.dampingFactor = 0.05;
    controls.enableZoom = false; // Prevent zooming in/out to break layout
    controls.enablePan = false;
    controls.autoRotate = true; // Slowly rotate by default
    controls.autoRotateSpeed = 2.0;

    // Listeners to stop auto-rotate when user interacts
    controls.addEventListener('start', () => { controls.autoRotate = false; });

    // 5. Animation Loop
    function animate() {
        requestAnimationFrame(animate);
        controls.update(); // required if damping or autoRotate is enabled
        
        // Slight bobbing effect to make it feel floating and premium
        const time = Date.now() * 0.001;
        helmetGroup.position.y = 0.5 + Math.sin(time) * 0.1;

        renderer.render(scene, camera);
    }
    
    animate();

    // 6. Handle Window Resize
    window.addEventListener('resize', () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });

    // Handle theme toggle changes for lighting
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === 'class') {
                const isLightMode = document.body.classList.contains('light-mode');
                if (isLightMode) {
                    mainLight.intensity = 2.5; 
                    ambientLight.intensity = 1.0;
                    blueBacklight.intensity = 0.5; // less neon in light mode
                } else {
                    mainLight.intensity = 1.5;
                    ambientLight.intensity = 0.5;
                    blueBacklight.intensity = 2.0;
                }
            }
        });
    });
    observer.observe(document.body, { attributes: true });
});
