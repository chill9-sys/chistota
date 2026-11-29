/*
 * three3d.js — 3D-сцены мебели для химчистки.
 * Строит процедурные модели кресел, диванов, кроватей и ковров
 * и показывает их во вкладках с возможностью вращения.
 */
(function () {
  "use strict";

  if (typeof THREE === "undefined") {
    console.warn("Three.js не загружен — 3D-модели недоступны.");
    return;
  }

  // Палитра в бело-зелёно-синей гамме
  var COLORS = {
    green: 0x2fa36b,
    greenDark: 0x1f7d50,
    blue: 0x1f6fd0,
    blueDark: 0x1557a5,
    soft: 0xe6f0fb,
    white: 0xf7fbfe,
    leg: 0x9aa9b8,
    legDark: 0x6f7f8f,
    accent: 0x8fd3b4
  };

  function mat(color, opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: opts.roughness != null ? opts.roughness : 0.75,
      metalness: opts.metalness != null ? opts.metalness : 0.05,
      flatShading: !!opts.flat
    });
  }

  function box(w, h, d, material, x, y, z) {
    var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function leg(x, z, h, material) {
    var mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.05, h, 12),
      material
    );
    mesh.position.set(x, h / 2, z);
    mesh.castShadow = true;
    return mesh;
  }

  // ===== Модели =====

  function buildChair() {
    var g = new THREE.Group();
    var fabric = mat(COLORS.green, { roughness: 0.85 });
    var fabricSoft = mat(COLORS.accent, { roughness: 0.9 });
    var legMat = mat(COLORS.legDark, { roughness: 0.5, metalness: 0.3 });

    // Каркас сиденья
    g.add(box(1.5, 0.28, 1.4, fabric, 0, 0.86, 0));
    // Подушка сиденья
    g.add(box(1.32, 0.2, 1.2, fabricSoft, 0, 1.05, 0.02));
    // Спинка
    g.add(box(1.5, 1.25, 0.28, fabric, 0, 1.6, -0.56));
    // Подушка спинки
    g.add(box(1.3, 1.0, 0.14, fabricSoft, 0, 1.6, -0.4));
    // Подлокотники
    g.add(box(0.24, 0.5, 1.35, fabric, -0.72, 1.12, 0));
    g.add(box(0.24, 0.5, 1.35, fabric, 0.72, 1.12, 0));
    // Ножки
    var h = 0.75;
    g.add(leg(-0.62, -0.55, h, legMat));
    g.add(leg(0.62, -0.55, h, legMat));
    g.add(leg(-0.62, 0.55, h, legMat));
    g.add(leg(0.62, 0.55, h, legMat));
    return g;
  }

  function buildSofa() {
    var g = new THREE.Group();
    var fabric = mat(COLORS.blue, { roughness: 0.85 });
    var cushion = mat(COLORS.soft, { roughness: 0.9 });
    var accent = mat(COLORS.green, { roughness: 0.85 });
    var legMat = mat(COLORS.legDark, { roughness: 0.5, metalness: 0.3 });

    // Основание
    g.add(box(3.4, 0.42, 1.5, fabric, 0, 0.62, 0));
    // Спинка
    g.add(box(3.4, 1.0, 0.32, fabric, 0, 1.2, -0.6));
    // Подлокотники
    g.add(box(0.38, 0.85, 1.5, fabric, -1.7, 1.0, 0));
    g.add(box(0.38, 0.85, 1.5, fabric, 1.7, 1.0, 0));
    // Подушки сиденья (3 шт.)
    var i;
    for (i = 0; i < 3; i++) {
      g.add(box(1.0, 0.24, 1.2, cushion, -1.0 + i * 1.0, 0.95, 0.04));
    }
    // Декоративные подушки на спинке
    g.add(box(0.7, 0.7, 0.16, accent, -0.9, 1.45, -0.36));
    g.add(box(0.7, 0.7, 0.16, accent, 0.9, 1.45, -0.36));
    // Ножки
    var h = 0.4;
    g.add(leg(-1.55, -0.6, h, legMat));
    g.add(leg(1.55, -0.6, h, legMat));
    g.add(leg(-1.55, 0.6, h, legMat));
    g.add(leg(1.55, 0.6, h, legMat));
    return g;
  }

  function buildBed() {
    var g = new THREE.Group();
    var frameMat = mat(COLORS.blueDark, { roughness: 0.6 });
    var mattress = mat(COLORS.white, { roughness: 0.95 });
    var blanket = mat(COLORS.green, { roughness: 0.9 });
    var pillow = mat(COLORS.soft, { roughness: 0.95 });
    var legMat = mat(COLORS.legDark, { roughness: 0.5, metalness: 0.3 });

    // Каркас
    g.add(box(2.3, 0.32, 3.1, frameMat, 0, 0.5, 0));
    // Изголовье
    g.add(box(2.3, 1.1, 0.2, frameMat, 0, 1.0, -1.55));
    // Матрас
    g.add(box(2.05, 0.36, 2.85, mattress, 0, 0.82, 0.05));
    // Одеяло (нижняя часть)
    g.add(box(2.1, 0.16, 1.9, blanket, 0, 1.02, 0.5));
    // Подушки
    g.add(box(0.85, 0.22, 0.55, pillow, -0.5, 1.05, -1.05));
    g.add(box(0.85, 0.22, 0.55, pillow, 0.5, 1.05, -1.05));
    // Ножки
    var h = 0.34;
    g.add(leg(-0.95, -1.35, h, legMat));
    g.add(leg(0.95, -1.35, h, legMat));
    g.add(leg(-0.95, 1.35, h, legMat));
    g.add(leg(0.95, 1.35, h, legMat));
    return g;
  }

  function buildCarpet() {
    var g = new THREE.Group();
    var base = mat(COLORS.blue, { roughness: 0.95 });
    var border = mat(COLORS.green, { roughness: 0.95 });
    var inner = mat(COLORS.soft, { roughness: 0.95 });
    var fringe = mat(COLORS.white, { roughness: 0.95 });

    // Основное полотно
    g.add(box(3.0, 0.1, 2.1, base, 0, 0, 0));
    // Внешняя кайма
    g.add(box(2.7, 0.12, 0.18, border, 0, 0.02, -0.9));
    g.add(box(2.7, 0.12, 0.18, border, 0, 0.02, 0.9));
    g.add(box(0.18, 0.12, 1.8, border, -1.35, 0.02, 0));
    g.add(box(0.18, 0.12, 1.8, border, 1.35, 0.02, 0));
    // Внутренний узор
    g.add(box(1.9, 0.12, 1.1, inner, 0, 0.025, 0));
    g.add(box(1.1, 0.13, 0.4, border, 0, 0.03, 0));

    // Бахрома по коротким сторонам
    var i;
    for (i = 0; i < 12; i++) {
      var zz = -0.9 + i * 0.16;
      g.add(box(0.16, 0.04, 0.05, fringe, -1.55, 0, zz));
      g.add(box(0.16, 0.04, 0.05, fringe, 1.55, 0, zz));
    }
    // Ковёр показываем слегка наклонённым, чтобы был виден узор
    g.rotation.x = -0.35;
    return g;
  }

  var BUILDERS = {
    chair: buildChair,
    sofa: buildSofa,
    bed: buildBed,
    carpet: buildCarpet
  };

  // ===== Сцена =====

  function Viewer(container) {
    this.container = container;
    this.current = "chair";
    this.model = null;
    this.dragging = false;
    this.lastX = 0;
    this.rotationY = 0;
    this.autoRotate = true;
    this.zoom = 1;
    this.baseDistance = 7.4;
    this.init();
  }

  Viewer.prototype.init = function () {
    var self = this;
    var w = this.container.clientWidth || 600;
    var h = this.container.clientHeight || 420;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    this.camera.position.set(3.4, 3.0, 5.6);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Свет
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    var hemi = new THREE.HemisphereLight(0xffffff, 0x9fb8d6, 0.7);
    hemi.position.set(0, 12, 0);
    this.scene.add(hemi);

    var key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(5, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    this.scene.add(key);

    var fill = new THREE.DirectionalLight(0x8fd3b4, 0.35);
    fill.position.set(-6, 4, -5);
    this.scene.add(fill);

    // Подиум / контактная тень
    this.ground = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 48),
      new THREE.MeshStandardMaterial({
        color: 0x1f6fd0,
        transparent: true,
        opacity: 0.08,
        roughness: 1
      })
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -1.9;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.showModel("chair");
    this.bindEvents();
    this.animate();
  };

  Viewer.prototype.showModel = function (name) {
    var builder = BUILDERS[name];
    if (!builder) return;
    this.current = name;

    if (this.model) {
      this.scene.remove(this.model);
      this.disposeGroup(this.model);
    }

    var group = builder();

    // Центрируем модель по габаритам и масштабируем под сцену
    var bbox = new THREE.Box3().setFromObject(group);
    var size = new THREE.Vector3();
    var center = new THREE.Vector3();
    bbox.getSize(size);
    bbox.getCenter(center);

    // Смещаем так, чтобы центр габаритов был в начале координат
    group.position.sub(center);

    var maxDim = Math.max(size.x, size.y, size.z) || 1;
    var targetSize = 3.4;
    var scale = targetSize / maxDim;
    var wrapper = new THREE.Group();
    wrapper.add(group);
    wrapper.scale.setScalar(scale);
    wrapper.rotation.y = this.rotationY;

    this.model = wrapper;
    this.scene.add(wrapper);

    // Подгоняем «землю» под высоту модели
    var halfH = (size.y * scale) / 2;
    this.ground.position.y = -halfH - 0.15;
  };

  Viewer.prototype.disposeGroup = function (obj) {
    obj.traverse(function (child) {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(function (m) { m.dispose(); });
        } else {
          child.material.dispose();
        }
      }
    });
  };

  Viewer.prototype.bindEvents = function () {
    var self = this;
    var el = this.renderer.domElement;

    el.addEventListener("pointerdown", function (e) {
      self.dragging = true;
      self.autoRotate = false;
      self.lastX = e.clientX;
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener("pointermove", function (e) {
      if (!self.dragging) return;
      var dx = e.clientX - self.lastX;
      self.lastX = e.clientX;
      self.rotationY += dx * 0.01;
      if (self.model) self.model.rotation.y = self.rotationY;
    });

    function endDrag() {
      self.dragging = false;
      // Возобновляем авто-вращение через паузу
      clearTimeout(self._idleTimer);
      self._idleTimer = setTimeout(function () {
        if (!self.dragging) self.autoRotate = true;
      }, 2500);
    }
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("pointerleave", function () {
      if (self.dragging) endDrag();
    });

    el.addEventListener("wheel", function (e) {
      e.preventDefault();
      self.zoom += e.deltaY > 0 ? 0.08 : -0.08;
      self.zoom = Math.min(1.8, Math.max(0.6, self.zoom));
      self.applyZoom();
    }, { passive: false });

    window.addEventListener("resize", function () { self.resize(); });

    if (window.ResizeObserver) {
      this._ro = new ResizeObserver(function () { self.resize(); });
      this._ro.observe(this.container);
    }
  };

  Viewer.prototype.applyZoom = function () {
    var d = this.baseDistance * this.zoom;
    // Нормализуем направление камеры
    var dir = this.camera.position.clone().normalize();
    this.camera.position.copy(dir.multiplyScalar(d));
    this.camera.lookAt(0, 0, 0);
  };

  Viewer.prototype.resetView = function () {
    this.rotationY = 0;
    this.zoom = 1;
    this.autoRotate = true;
    if (this.model) this.model.rotation.y = 0;
    this.camera.position.set(3.4, 3.0, 5.6);
    this.camera.lookAt(0, 0, 0);
  };

  Viewer.prototype.resize = function () {
    var w = this.container.clientWidth;
    var h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  Viewer.prototype.animate = function () {
    var self = this;
    function loop() {
      requestAnimationFrame(loop);
      if (self.autoRotate && self.model) {
        self.rotationY += 0.004;
        self.model.rotation.y = self.rotationY;
      }
      self.renderer.render(self.scene, self.camera);
    }
    loop();
  };

  // ===== Публичный API =====
  var instance = null;

  window.ThreeViewer = {
    init: function (selector) {
      var el = document.querySelector(selector);
      if (!el) return null;
      if (instance) return instance;
      try {
        instance = new Viewer(el);
      } catch (e) {
        // WebGL недоступен — показываем заглушку вместо 3D
        console.warn("Не удалось запустить 3D-просмотр:", e);
        instance = null;
        el.classList.add("viewer__canvas--empty");
        el.textContent = "3D-просмотр недоступен: браузер не поддерживает WebGL.";
      }
      return instance;
    },
    show: function (name) {
      if (instance) instance.showModel(name);
    },
    reset: function () {
      if (instance) instance.resetView();
    }
  };
})();
