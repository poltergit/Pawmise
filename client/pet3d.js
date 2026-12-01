(function (root) {
  const stages = [0.84, 0.9, 0.96, 1];
  const animationNames = [
    "Idle",
    "Walk",
    "Run",
    "Sit",
    "Lie_Down",
    "Tail_Wag",
    "Jump",
    "Bark",
    "Paw_Shake",
    "Head_Tilt",
    "Play_Excited",
    "Sleep",
    "Eat",
  ];
  const stageOf = (level) => (level < 3 ? 0 : level < 6 ? 1 : level < 10 ? 2 : 3);
  const stageScale = (level) => stages[stageOf(level)];
  const moodAnimation = (mood) =>
    mood === 3 ? "Sleep" : mood === 2 ? "Play_Excited" : mood === 1 ? "Walk" : "Idle";
  const Pet3D = {
    on: false,
    modelUrl: "models/golden_retriever_pet.glb",
    animationNames,
    stageOf,
    stageScale,
    moodAnimation,
  };

  let scene,
    camera,
    renderer,
    mixer,
    modelRoot,
    gltfScene,
    visible = true,
    loaded = false,
    currentKey = "",
    currentState = null,
    currentStage = -1,
    currentMood = 0,
    displayedScale = 1,
    targetScale = 1,
    activeAction = null,
    tailAction = null,
    returnAfterAction = null,
    idleTimer = 15,
    frameTime = 0,
    reducedMotion = false;
  const clips = new Map();
  const actions = new Map();
  const wearableRoots = [];

  function getAction(name) {
    const clip = clips.get(name);
    if (!clip || !mixer) return null;
    if (!actions.has(name)) actions.set(name, mixer.clipAction(clip));
    return actions.get(name);
  }

  function fadeTail(weight) {
    const next = weight > 0 ? getAction("Tail_Wag") : null;
    if (tailAction === next) {
      if (next) next.setEffectiveWeight(weight);
      return;
    }
    if (tailAction) tailAction.fadeOut(0.18);
    tailAction = next;
    if (next) {
      next.reset();
      next.setLoop(root.THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = false;
      next.setEffectiveWeight(weight);
      next.play();
    }
  }

  function loop(name, wagWeight) {
    const next = getAction(name);
    if (!next) return;
    returnAfterAction = null;
    if (activeAction !== next) {
      next.reset();
      next.setLoop(root.THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = false;
      if (activeAction) activeAction.crossFadeTo(next, 0.22, false);
      else next.fadeIn(0.22);
      next.play();
      activeAction = next;
    }
    fadeTail(wagWeight || 0);
  }

  function playOnce(name, resumeName, resumeWag) {
    const next = getAction(name);
    if (!next) {
      loop(resumeName || "Idle", resumeWag || 0);
      return;
    }
    returnAfterAction = {
      name: resumeName || "Idle",
      wag: resumeWag || 0,
    };
    next.reset();
    next.setLoop(root.THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
    if (activeAction) activeAction.crossFadeTo(next, 0.16, false);
    else next.fadeIn(0.16);
    next.play();
    activeAction = next;
    idleTimer = 12 + Math.random() * 14;
    fadeTail(0);
  }

  function onAnimationFinished(event) {
    if (event.action !== activeAction || !returnAfterAction) return;
    const resume = returnAfterAction;
    activeAction = null;
    returnAfterAction = null;
    loop(resume.name, resume.wag);
  }

  function material(color, roughness) {
    return new root.THREE.MeshStandardMaterial({
      color,
      roughness: roughness == null ? 0.78 : roughness,
      metalness: 0.02,
    });
  }

  function mesh(parent, geometry, mat, position, rotation, scale) {
    const item = new root.THREE.Mesh(geometry, mat);
    if (position) item.position.set(position[0], position[1], position[2]);
    if (rotation) item.rotation.set(rotation[0], rotation[1], rotation[2]);
    if (scale) item.scale.set(scale[0], scale[1], scale[2]);
    parent.add(item);
    return item;
  }

  function anchor(name) {
    const bone = gltfScene && gltfScene.getObjectByName(name);
    if (!bone) return null;
    const group = new root.THREE.Group();
    bone.add(group);
    wearableRoots.push(group);
    return group;
  }

  function disposeTree(object) {
    object.traverse((item) => {
      if (item.geometry) item.geometry.dispose();
      if (item.material) {
        for (const mat of Array.isArray(item.material) ? item.material : [item.material])
          mat.dispose();
      }
    });
    if (object.parent) object.parent.remove(object);
  }

  function clearWearables() {
    for (const item of wearableRoots) disposeTree(item);
    wearableRoots.length = 0;
  }

  function addHeadWear(id) {
    const T = root.THREE,
      head = anchor("Head");
    if (!head) return;
    if (id === "bow") {
      const gold = material(0xf4c84c),
        red = material(0xc8493c);
      mesh(head, new T.SphereGeometry(1, 16, 12), red, [-0.08, 0.22, 0.24], [0, 0, -0.5], [0.13, 0.08, 0.035]);
      mesh(head, new T.SphereGeometry(1, 16, 12), red, [-0.08, 0.22, 0.24], [0, 0, 0.5], [0.13, 0.08, 0.035]);
      mesh(head, new T.SphereGeometry(1, 12, 8), gold, [-0.08, 0.22, 0.28], null, [0.045, 0.045, 0.035]);
    } else if (id === "flower") {
      const gold = material(0xf4c84c),
        petals = material(0xfff5dc);
      mesh(head, new T.SphereGeometry(1, 12, 8), petals, [-0.08, 0.22, 0.25], null, [0.07, 0.07, 0.035]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        mesh(
          head,
          new T.SphereGeometry(1, 10, 8),
          gold,
          [-0.08 + Math.cos(a) * 0.09, 0.22 + Math.sin(a) * 0.09, 0.25],
          null,
          [0.045, 0.045, 0.025],
        );
      }
    } else if (id === "crown") {
      const gold = material(0xf4c84c);
      mesh(head, new T.CylinderGeometry(0.22, 0.26, 0.16, 10), gold, [0.02, 0.34, 0]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        mesh(
          head,
          new T.ConeGeometry(0.055, 0.14, 6),
          gold,
          [0.02 + Math.cos(a) * 0.2, 0.48, Math.sin(a) * 0.2],
        );
      }
    } else if (["tophat", "santa", "pumpkin"].includes(id)) {
      const hat = material(id === "pumpkin" ? 0xe47838 : id === "santa" ? 0xc8493c : 0x563724);
      mesh(head, new T.CylinderGeometry(0.16, 0.22, 0.32, 14), hat, [0.02, 0.48, 0]);
      mesh(head, new T.CylinderGeometry(0.31, 0.31, 0.045, 18), hat, [0.02, 0.31, 0]);
      if (id === "santa")
        mesh(head, new T.SphereGeometry(0.07, 12, 8), material(0xffe5ad), [0.02, 0.66, 0]);
    }
  }

  function addFaceWear(id) {
    const T = root.THREE,
      face = anchor("Head");
    if (!face) return;
    if (id === "sparkle") {
      const white = new T.MeshStandardMaterial({
        color: 0xfff5dc,
        emissive: 0x332711,
        roughness: 0.35,
      });
      for (const side of [-1, 1])
        mesh(face, new T.OctahedronGeometry(0.1), white, [0.12, 0.17, side * 0.42]);
      return;
    }
    const glass = material(id === "shades" ? 0x362b26 : 0x392c22, 0.32);
    const lens = new T.MeshStandardMaterial({
      color: id === "shades" ? 0x241d1a : 0xb7d2d3,
      transparent: id !== "shades",
      opacity: id === "shades" ? 0.88 : 0.36,
      roughness: 0.3,
      side: T.DoubleSide,
    });
    for (const side of [-1, 1]) {
      mesh(
        face,
        new T.CircleGeometry(0.085, 24),
        lens,
        [0.12, 0.13, side * 0.44],
      );
      mesh(
        face,
        new T.TorusGeometry(0.085, 0.016, 8, 20),
        glass,
        [0.12, 0.13, side * 0.44],
      );
    }
    mesh(face, new T.BoxGeometry(0.04, 0.018, 0.23), glass, [0.12, 0.13, 0]);
  }

  function addNeckWear(id, branch, level) {
    const T = root.THREE,
      neck = anchor("Neck");
    if (!neck) return;
    const colors = { doer: 0x3886c8, talker: 0xd77353, dreamer: 0x5d9c78 },
      collarColor = colors[branch] || colors.doer,
      collar = material(collarColor);
    mesh(
      neck,
      new T.TorusGeometry(0.34, 0.06, 8, 24),
      collar,
      [0.15, -0.03, 0],
      [0, Math.PI / 2, 0],
    );
    mesh(
      neck,
      new T.OctahedronGeometry(level >= 10 ? 0.11 : 0.075),
      material(0xf4c84c, 0.36),
      [0.2, -0.17, 0.46],
      null,
      [0.8, 1, 0.5],
    );
    if (level >= 10)
      mesh(neck, new T.BoxGeometry(0.06, 0.14, 0.025), material(0xc8493c), [0.18, -0.28, 0.4]);
    if (id === "scarf") {
      mesh(
        neck,
        new T.TorusGeometry(0.36, 0.07, 8, 24),
        material(0x5d9c78),
        [0.2, -0.03, 0],
        [0, Math.PI / 2, 0],
      );
      mesh(
        neck,
        new T.BoxGeometry(0.1, 0.3, 0.055),
        material(0x5d9c78),
        [0.3, -0.2, 0.46],
        [0.1, 0, -0.08],
      );
    } else if (id === "bowtie") {
      const bow = material(0xd77353);
      mesh(neck, new T.SphereGeometry(1, 12, 8), bow, [0.2, -0.06, 0.44], [0, 0, 0.5], [0.11, 0.07, 0.035]);
      mesh(neck, new T.SphereGeometry(1, 12, 8), bow, [0.2, -0.06, 0.44], [0, 0, -0.5], [0.11, 0.07, 0.035]);
      mesh(neck, new T.SphereGeometry(1, 10, 8), material(0xf4c84c), [0.2, -0.06, 0.47], null, [0.035, 0.035, 0.025]);
    }
  }

  function addBackWear(id) {
    const T = root.THREE;
    if (id === "aura") {
      const aura = new T.Group();
      modelRoot.add(aura);
      wearableRoots.push(aura);
      mesh(
        aura,
        new T.SphereGeometry(1.65, 24, 18),
        new T.MeshBasicMaterial({
          color: 0xfff1b8,
          transparent: true,
          opacity: 0.13,
          side: T.BackSide,
          depthWrite: false,
        }),
        [0, 0, 0],
        null,
        [1.05, 0.78, 0.58],
      );
    } else if (id === "wings") {
      const spine = anchor("Spine");
      if (!spine) return;
      const shape = new T.Shape();
      shape.moveTo(-0.3, -0.12);
      shape.bezierCurveTo(-0.46, 0.03, -0.4, 0.36, -0.12, 0.42);
      shape.bezierCurveTo(0.14, 0.48, 0.34, 0.22, 0.29, -0.08);
      shape.bezierCurveTo(0.12, -0.3, -0.12, -0.28, -0.3, -0.12);
      const cream = new T.MeshStandardMaterial({
        color: 0xe7c98e,
        roughness: 0.95,
        side: T.DoubleSide,
      });
      for (const side of [-1, 1]) {
        const wing = new T.Group();
        wing.position.set(-0.3, 0.28, side * 0.43);
        wing.rotation.z = side * 0.12;
        spine.add(wing);
        wearableRoots.push(wing);
        mesh(wing, new T.ShapeGeometry(shape, 16), cream, [0, 0, 0], null, [0.42, 0.42, 1]);
      }
    }
  }

  function applyWearables(worn, branch) {
    clearWearables();
    const items = worn || {};
    if (items.head) addHeadWear(items.head);
    if (items.face) addFaceWear(items.face);
    addNeckWear(items.neck, branch, currentState ? currentState.level : 1);
    if (items.back) addBackWear(items.back);
  }

  function addEyeDetails() {
    const T = root.THREE,
      head = gltfScene.getObjectByName("Head");
    if (!head) return;
    const iris = material(0x3d2418, 0.38),
      pupil = material(0x17110d, 0.22),
      shine = new T.MeshBasicMaterial({ color: 0xffffff });
    for (const side of [-1, 1]) {
      mesh(
        head,
        new T.SphereGeometry(1, 16, 12),
        iris,
        [0.12, 0.13, side * 0.38],
        null,
        [0.06, 0.065, 0.045],
      );
      mesh(
        head,
        new T.SphereGeometry(1, 12, 10),
        pupil,
        [0.15, 0.135, side * 0.42],
        null,
        [0.03, 0.034, 0.022],
      );
      mesh(
        head,
        new T.SphereGeometry(1, 8, 6),
        shine,
        [0.145, 0.155, side * 0.44],
        null,
        [0.011, 0.013, 0.009],
      );
    }
  }

  function wagForMood(mood) {
    return mood === 1 ? 0.6 : mood === 2 ? 0.9 : 0.24;
  }

  function updateState(next) {
    const previous = currentState;
    currentState = next;
    if (!loaded || !modelRoot) return;

    const stage = stageOf(next.level);
    targetScale = stageScale(next.level);
    if (!previous) displayedScale = targetScale;
    modelRoot.scale.setScalar(displayedScale);
    if (
      !previous ||
      JSON.stringify(previous.worn) !== JSON.stringify(next.worn) ||
      previous.branch !== next.branch
    )
      applyWearables(next.worn, next.branch);

    if (!previous) {
      currentStage = stage;
      currentMood = next.mood;
      loop(next.mood === 3 ? "Sleep" : "Idle", next.mood === 3 ? 0 : wagForMood(next.mood));
      return;
    }
    if (stage !== currentStage) {
      currentStage = stage;
      currentMood = next.mood;
      playOnce("Jump", next.mood === 3 ? "Sleep" : "Idle", next.mood === 3 ? 0 : wagForMood(next.mood));
      return;
    }
    if (next.mood !== currentMood) {
      currentMood = next.mood;
      const animation = moodAnimation(next.mood);
      if (animation === "Sleep") loop(animation, 0);
      else if (animation === "Walk" || animation === "Play_Excited")
        playOnce(animation, "Idle", wagForMood(next.mood));
      else loop(animation, wagForMood(next.mood));
      return;
    }
    if (previous.seed !== next.seed) playOnce("Head_Tilt", "Idle", wagForMood(next.mood));
  }

  function fail(error) {
    if (!Pet3D.on) return;
    console.error("Could not load the Pawmise golden retriever model.", error);
    Pet3D.on = false;
    if (renderer) renderer.dispose();
    root.dispatchEvent(new Event("pet3d-off"));
  }

  function loadModel() {
    const loader = new root.THREE.GLTFLoader();
    loader.load(
      Pet3D.modelUrl,
      (gltf) => {
        if (!Pet3D.on) {
          disposeTree(gltf.scene);
          return;
        }
        gltfScene = gltf.scene;
        gltfScene.updateMatrixWorld(true);
        const bounds = new root.THREE.Box3().setFromObject(gltfScene);
        const center = bounds.getCenter(new root.THREE.Vector3());
        modelRoot = new root.THREE.Group();
        modelRoot.position.copy(center).multiplyScalar(-1);
        scene.add(modelRoot);
        modelRoot.add(gltfScene);
        displayedScale = targetScale = currentState ? stageScale(currentState.level) : 1;
        modelRoot.scale.setScalar(displayedScale);
        addEyeDetails();

        mixer = new root.THREE.AnimationMixer(gltfScene);
        mixer.addEventListener("finished", onAnimationFinished);
        for (const clip of gltf.animations) clips.set(clip.name, clip);
        for (const name of animationNames) {
          if (!clips.has(name)) console.warn("Golden retriever model is missing animation:", name);
        }
        loaded = true;
        currentStage = stageOf(currentState ? currentState.level : 1);
        currentMood = currentState ? currentState.mood : 0;
        applyWearables(currentState ? currentState.worn : {}, currentState && currentState.branch);
        loop(
          currentState && currentState.mood === 3 ? "Sleep" : "Idle",
          currentState && currentState.mood === 3 ? 0 : wagForMood(currentState ? currentState.mood : 0),
        );
      },
      undefined,
      fail,
    );
  }

  Pet3D.init = function (element) {
    const T = root.THREE;
    if (!T || !T.GLTFLoader) return false;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch (error) {
      return false;
    }
    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    if (T.sRGBEncoding !== undefined) renderer.outputEncoding = T.sRGBEncoding;
    element.innerHTML = "";
    element.appendChild(renderer.domElement);
    scene = new T.Scene();
    const viewHeight = 3.35;
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    camera.position.set(4.5, 2.4, 7.5);
    camera.lookAt(0, 0, 0);
    const resize = () => {
      const rect = element.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width || 250));
      const height = Math.max(1, Math.round(rect.height || 250));
      renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.left = (-viewHeight * width) / height / 2;
      camera.right = (viewHeight * width) / height / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();
    };
    resize();
    if (root.ResizeObserver) new root.ResizeObserver(resize).observe(element);
    else root.addEventListener("resize", resize);

    scene.add(new T.HemisphereLight(0xfff3db, 0x59432e, 1.15));
    const keyLight = new T.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(3.5, 5, 5);
    scene.add(keyLight);
    const fillLight = new T.DirectionalLight(0xffd49a, 0.55);
    fillLight.position.set(-4, 2, -3);
    scene.add(fillLight);
    if (root.IntersectionObserver)
      new root.IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
      }).observe(element);
    renderer.domElement.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      fail(new Error("WebGL context was lost."));
    });

    const frame = (ms) => {
      if (!Pet3D.on) return;
      root.requestAnimationFrame(frame);
      if (!visible || document.hidden || !loaded) return;
      const reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        if (!reducedMotion) {
          mixer.stopAllAction();
          activeAction = null;
          tailAction = null;
          returnAfterAction = null;
          loop("Idle", 0);
          mixer.update(0);
          displayedScale = targetScale;
          if (modelRoot) modelRoot.scale.setScalar(displayedScale);
          reducedMotion = true;
        }
        renderer.render(scene, camera);
        return;
      }
      if (reducedMotion) {
        reducedMotion = false;
        loop(currentMood === 3 ? "Sleep" : "Idle", currentMood === 3 ? 0 : wagForMood(currentMood));
      }
      const seconds = ms / 1000;
      const dt = Math.min(0.05, frameTime ? seconds - frameTime : 0);
      frameTime = seconds;
      if (modelRoot && displayedScale !== targetScale) {
        displayedScale += (targetScale - displayedScale) * Math.min(1, dt * 3.5);
        if (Math.abs(targetScale - displayedScale) < 0.001) displayedScale = targetScale;
        modelRoot.scale.setScalar(displayedScale);
      }
      mixer.update(dt);
      if (currentMood !== 3 && activeAction && activeAction === actions.get("Idle")) {
        idleTimer -= dt;
        if (idleTimer <= 0) {
          idleTimer = 12 + Math.random() * 14;
          playOnce("Head_Tilt", "Idle", wagForMood(currentMood));
        }
      }
      renderer.render(scene, camera);
    };
    Pet3D.on = true;
    root.requestAnimationFrame(frame);
    loadModel();
    return true;
  };

  Pet3D.set = function (level, seed, mood, worn, branch) {
    const next = {
      level: Math.max(1, Number(level) || 1),
      seed,
      mood: [0, 1, 2, 3].includes(Number(mood)) ? Number(mood) : 0,
      worn: worn || {},
      branch: branch || null,
    };
    const key = [
      next.level,
      next.seed,
      next.mood,
      JSON.stringify(next.worn),
      next.branch || "",
    ].join("|");
    if (key === currentKey) return;
    currentKey = key;
    updateState(next);
  };

  Pet3D.boop = function () {
    if (root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (loaded) playOnce("Play_Excited", currentMood === 3 ? "Sleep" : "Idle", wagForMood(currentMood));
  };

  Pet3D.play = function (name) {
    if (!animationNames.includes(name) || !clips.has(name) || !loaded) return false;
    if (name === "Idle" || name === "Sleep" || name === "Sit")
      loop(name, name === "Sleep" ? 0 : wagForMood(currentMood));
    else playOnce(name, currentMood === 3 ? "Sleep" : "Idle", wagForMood(currentMood));
    return true;
  };

  root.Pet3D = Pet3D;
  if (typeof module !== "undefined") module.exports = Pet3D;
})(typeof window !== "undefined" ? window : globalThis);
