// Ждем, пока вся страница (HTML) загрузится
window.addEventListener('DOMContentLoaded', function() {

    // --- 1. Инициализация ---
    const canvas = document.getElementById('renderCanvas');
    const loader = document.getElementById('loader');
    const codeOutput = document.getElementById('code-output');
    const enterPrompt = document.getElementById('enter-prompt');
    let readyToEnter = false;

    if (!canvas || !codeOutput || !enterPrompt) {
        console.error('КРИТИЧЕСКАЯ ОШИБКА: Не найдены элементы Canvas или Loader!');
        if(loader) loader.innerText = 'ERROR';
        return;
    }

    const engine = new BABYLON.Engine(canvas, true);
    const scene = new BABYLON.Scene(engine);
    const assetsManager = new BABYLON.AssetsManager(scene);

    // --- 2. Настройка сцены (камера и свет) ---
    scene.clearColor = new BABYLON.Color4(0.1, 0.1, 0.15, 1.0);
    const glowLayer = new BABYLON.GlowLayer("glow", scene);
    glowLayer.intensity = 0.6;
    const camera = new BABYLON.ArcRotateCamera("camera", -Math.PI / 2, 0.1, 180, BABYLON.Vector3.Zero(), scene);
    camera.attachControl(canvas, true);
    camera.lowerRadiusLimit = 30; camera.upperRadiusLimit = 300; camera.wheelDeltaPercentage = 0.01;
    // camera.autoRotate = true; // Будет включено после Enter
    camera.autoRotateSpeed = 0.05;

    const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(1, 1, 0), scene); light.intensity = 0.5;
    const pointLight1 = new BABYLON.PointLight("pl1", new BABYLON.Vector3(0, 50, -100), scene); pointLight1.intensity = 1.0;
    const pointLight2 = new BABYLON.PointLight("pl2", new BABYLON.Vector3(0, -50, 100), scene); pointLight2.intensity = 0.8;

    // --- 3. Загрузка данных из Django ---
    const projectsDataEl = document.getElementById('project-data');
    const projectMeshes = [];
    const projectDetailModal = new bootstrap.Modal(document.getElementById('projectDetailModal'));
    const ringMeshes = [];

    if (!projectsDataEl) { console.error('#project-data не найден.'); return; }

    // --- 4. Определяем ассеты для загрузки ---
    const flareTextureTask = assetsManager.addTextureTask("flareTask", "https://assets.babylonjs.com/textures/flare.png");

    // --- 5. Анимация печати кода ---
    const codeLines = [ "Initializing INTC Projects v3.0...", "Connecting to Quantum Entanglement Network...", "Compiling Babylon.js Shaders...", "Loading Project Data...", "Generating Hyper-Realistic Galaxies...", "Checking Temporal Flux...", "System Ready.", "", "Welcome Operator!" ];
    let lineIndex = 0; let charIndex = 0; let typingInterval;
    function typeCode() {
        if (!codeOutput) return; codeOutput.style.borderRight = '2px solid #00FF00';
        typingInterval = setInterval(() => {
            if (lineIndex < codeLines.length) {
                const currentLine = codeLines[lineIndex];
                if (charIndex < currentLine.length) { codeOutput.textContent += currentLine.charAt(charIndex); charIndex++; } else { codeOutput.textContent += '\n'; lineIndex++; charIndex = 0; }
            } else {
                clearInterval(typingInterval); enterPrompt.style.display = 'block'; readyToEnter = true; codeOutput.style.borderRight = 'none';
            }
        }, 50);
    }

    // --- 6. Обработчик завершения загрузки ассетов ---
    assetsManager.onFinish = function(tasks) {
        const flareTexture = flareTextureTask.texture;
        try {
            const projectsData = JSON.parse(projectsDataEl.textContent);
            if (projectsData.length === 0) { console.warn("Проектов 0."); }
            createProjectGalaxy(projectsData);
            createBackgroundParticles(flareTexture);
            typeCode(); // Запускаем печать
        } catch (e) {
            console.error('Ошибка:', e); if(codeOutput) codeOutput.textContent = `ERROR:\n${e.message}`; if(enterPrompt) enterPrompt.style.display = 'none';
        }
    };

    // --- 7. Запуск загрузки! ---
    assetsManager.load();

    // --- 8. Функции создания сцены ---
    function createProjectGalaxy(projects) {
        const numProjects = projects.length;
        const core = BABYLON.MeshBuilder.CreateSphere("core", { diameter: 8 }, scene); const coreMaterial = new BABYLON.StandardMaterial("coreMat", scene); coreMaterial.emissiveColor = new BABYLON.Color3(1, 0.8, 0.4); coreMaterial.disableLighting = true; core.material = coreMaterial; glowLayer.addIncludedOnlyMesh(core);
        const ringRadii = [40, 70, 100]; const numRings = ringRadii.length;
        ringRadii.forEach((radius, i) => { const ring = BABYLON.MeshBuilder.CreateTorus("ring" + i, { diameter: radius * 2, thickness: 0.5, tessellation: 96 }, scene); const ringMaterial = new BABYLON.StandardMaterial("ringMat" + i, scene); ringMaterial.emissiveColor = BABYLON.Color3.FromHexString("#FFFF00"); ringMaterial.disableLighting = true; ring.material = ringMaterial; ringMeshes.push(ring); glowLayer.addIncludedOnlyMesh(ring); });
        const guiTexture = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI");
        projects.forEach((project, i) => {
            const sphereMesh = BABYLON.MeshBuilder.CreateSphere("project_" + project.id, { segments: 32, diameter: 10 }, scene); const hue = Math.floor((i / numProjects) * 360); const dynamicColor = BABYLON.Color3.FromHSV(hue, 1, 1); const pbrMaterial = new BABYLON.PBRMetallicRoughnessMaterial("pbr" + i, scene); pbrMaterial.baseColor = dynamicColor; pbrMaterial.emissiveColor = dynamicColor; pbrMaterial.metallic = 0.1; pbrMaterial.roughness = 0.5; sphereMesh.material = pbrMaterial; glowLayer.addIncludedOnlyMesh(sphereMesh);
            const ringIndex = i % numRings; const radius = ringRadii[ringIndex]; const angle = Math.random() * Math.PI * 2; sphereMesh.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 5, Math.sin(angle) * radius); sphereMesh.metadata = project; projectMeshes.push(sphereMesh);
            const label = new BABYLON.GUI.Rectangle("label for ".concat(project.name)); label.background = "rgba(0, 0, 0, 0.5)"; label.height = "30px"; label.width = "180px"; label.cornerRadius = 5; label.thickness = 1; label.color = "#555"; guiTexture.addControl(label); const text = new BABYLON.GUI.TextBlock(); text.text = project.name; text.color = "white"; text.fontSize = 14; label.addControl(text); label.linkWithMesh(sphereMesh); label.linkOffsetY = -70;
        });
    }
    function createBackgroundParticles(texture) { const particleSystem = new BABYLON.ParticleSystem("particles", 5000, scene); particleSystem.particleTexture = texture; particleSystem.emitter = BABYLON.Vector3.Zero(); particleSystem.minEmitBox = new BABYLON.Vector3(-150, -150, -150); particleSystem.maxEmitBox = new BABYLON.Vector3(150, 150, 150); particleSystem.minSize = 0.1; particleSystem.maxSize = 0.3; particleSystem.emitRate = 500; particleSystem.start(); }

    // --- 9. Интерактивность (Клик) ---
    scene.onPointerDown = function (evt, pickResult) {
        scene.render(); // Форсируем рендер для клика
        if (pickResult.hit && projectMeshes.includes(pickResult.pickedMesh)) {
            const mesh = pickResult.pickedMesh; const project = mesh.metadata;
            document.getElementById('project-name').innerText = project.name; document.getElementById('project-authors').innerText = project.authors; document.getElementById('project-description').innerText = project.description;
            const demoLink = document.getElementById('project-demo-link'); demoLink.style.display = project.demo_link ? 'inline-block' : 'none'; demoLink.href = project.demo_link || '#';
            projectDetailModal.show();
        }
     };

    // --- 10. Интерактивность (Наведение) ---
    let lastHoveredMesh = null;
    scene.onPointerMove = function () {
        scene.render(); // Форсируем рендер для наведения
        const pickResult = scene.pick(scene.pointerX, scene.pointerY);
        if (pickResult.hit && projectMeshes.includes(pickResult.pickedMesh)) {
            const mesh = pickResult.pickedMesh; if (mesh !== lastHoveredMesh) { if (lastHoveredMesh) { lastHoveredMesh.scaling = new BABYLON.Vector3(1, 1, 1); } lastHoveredMesh = mesh; lastHoveredMesh.scaling = new BABYLON.Vector3(1.2, 1.2, 1.2); canvas.style.cursor = "pointer"; }
        } else { if (lastHoveredMesh) { lastHoveredMesh.scaling = new BABYLON.Vector3(1, 1, 1); lastHoveredMesh = null; canvas.style.cursor = "default"; } }
     };

    // --- 11. Адаптивность ---
    window.addEventListener('resize', function () { engine.resize(); });

    // --- 12. Обработчик нажатия Enter ---
    function enterKeyListener(event) {
        if (event.key === "Enter" && readyToEnter) {
            loader.style.opacity = '0'; setTimeout(() => { loader.style.display = 'none'; }, 500);
            engine.runRenderLoop(function () { // ЗАПУСКАЕМ РЕНДЕР ПОСЛЕ ENTER
                camera.alpha += camera.autoRotateSpeed / 100; // Включаем вращение камеры
                if (ringMeshes.length > 0) { ringMeshes[0].rotation.y += 0.001; ringMeshes[1].rotation.y -= 0.0008; ringMeshes[2].rotation.y += 0.0012; }
                projectMeshes.forEach(mesh => { mesh.rotation.y += 0.002; });
                scene.render();
            });
            window.removeEventListener('keydown', enterKeyListener);
        }
    }
    window.addEventListener('keydown', enterKeyListener);

}); // Конец DOMContentLoaded