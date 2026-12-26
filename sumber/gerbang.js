/** Gerbang 3D untuk pembuka. Bagian tengahnya tembus ke halaman, jadi saat pintu terbuka beranda langsung terlihat. */
import {
    ACESFilmicToneMapping, BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh,
    MeshBasicMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, RepeatWrapping, Scene, Shape,
    ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';

const L = 1.3, BAHU = 2.25, PUNCAK = 3.95; // setengah lebar, tinggi bahu, dan puncak lengkung pintu
const mulus = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
const antara = (a, b, t) => a + (b - a) * t;

/** Lengkung runcing; `n` melebarkan ke luar. */
function lengkung(s, n = 0) {
    const w = L + n, p = PUNCAK + n * 1.35, h = p - BAHU;
    s.moveTo(-w, 0); s.lineTo(-w, BAHU);
    s.bezierCurveTo(-w, BAHU + h * 0.52, -w * 0.42, p - h * 0.3, 0, p);
    s.bezierCurveTo(w * 0.42, p - h * 0.3, w, BAHU + h * 0.52, w, BAHU);
    s.lineTo(w, 0); s.closePath();
    return s;
}
/** Separuh lengkung untuk satu daun pintu, engsel di x = 0. */
function daun(i = 0) {
    const s = new Shape(), w = L - i, p = PUNCAK - i * 1.7, h = p - BAHU;
    s.moveTo(i, i); s.lineTo(i, BAHU);
    s.bezierCurveTo(i, BAHU + h * 0.52, i + (w - i) * 0.58, p - h * 0.3, w, p - (i ? i * 0.5 : 0));
    s.lineTo(w, i); s.closePath();
    return s;
}
const persegi = (x1, y1, x2, y2, S = Shape) => { const s = new S(); s.moveTo(x1, y1); s.lineTo(x2, y1); s.lineTo(x2, y2); s.lineTo(x1, y2); s.closePath(); return s; };
function bintang(r) {
    const s = new Shape();
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, j = i % 2 ? r * 0.7654 : r; s[i ? 'lineTo' : 'moveTo'](j * Math.cos(a), j * Math.sin(a)); }
    s.closePath();
    return s;
}
/** Pola bintang untuk warna dan ukiran timbul. */
function pola(dasar, garis, tebal) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = dasar; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = garis; x.lineWidth = tebal;
    for (const r of [128, 52]) {
        x.beginPath();
        for (let i = 0; i <= 16; i++) { const a = (i * Math.PI) / 8, j = i % 2 ? r * 0.7654 : r; x.lineTo(128 + j * Math.cos(a), 128 + j * Math.sin(a)); }
        x.stroke();
    }
    const t = new CanvasTexture(c);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(2.4, 2.4);
    t.anisotropy = 4;
    return t;
}

export function buatGerbang(kanvas) {
    const gambar = new WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    gambar.setClearColor(0x000000, 0);
    gambar.toneMapping = ACESFilmicToneMapping;
    gambar.toneMappingExposure = 0.92;
    gambar.shadowMap.enabled = true;
    gambar.shadowMap.type = PCFSoftShadowMap;

    const adegan = new Scene(), kamera = new PerspectiveCamera(32, 1, 0.05, 120);
    const warna = pola('#ffffff', '#cdb887', 5), timbul = pola('#808080', '#ffffff', 12);
    warna.colorSpace = SRGBColorSpace;
    const bahan = (color, lain = {}) => new MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...lain });
    const batu = bahan('#cfc3a2', { map: warna, bumpMap: timbul, bumpScale: 2.2, roughness: 0.8 }), batuPolos = bahan('#d8ceb2', { roughness: 0.7 }), tua = bahan('#0b3d2e'), tangga = bahan('#a99f84', { roughness: 0.85 });
    const pintu = bahan('#0b3f2f', { roughness: 0.5 }), ukir = bahan('#0a3728', { map: warna, bumpMap: timbul, bumpScale: 3 });
    const emas = bahan('#c99a2e', { metalness: 0.5, roughness: 0.32, emissive: new Color('#4a3305'), emissiveIntensity: 0.5 });
    const nyala = new MeshBasicMaterial({ color: '#ffe9a8' });

    const timbulkan = (bentuk, depth, b = 0.02) => new ExtrudeGeometry(bentuk, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 28 });
    const taruh = (induk, geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; induk.add(m); return m; };
    const kotak = (induk, w, h, d, mat, x, y, z) => taruh(induk, new BoxGeometry(w, h, d), mat, x, y, z);
    const cincin = (n1, n2, depth) => { const s = lengkung(new Shape(), n1); s.holes.push(lengkung(new Shape(), n2)); return timbulkan(s, depth); };

    // Dinding belakang selebar layar, berlubang hanya di pintu
    const dinding = persegi(-60, -40, 60, 60);
    dinding.holes.push(lengkung(new Shape(), 0.02));
    const latar = taruh(adegan, new ShapeGeometry(dinding, 28), bahan('#07301f', { map: warna, roughness: 0.95 }));
    latar.castShadow = false;

    const gerbang = new Group();
    adegan.add(gerbang);
    // Badan gerbang, kusen, dan garis emas
    const badan = persegi(-2.25, 0, 2.25, 4.95);
    badan.holes.push(lengkung(new Shape(), 0.24));
    taruh(gerbang, timbulkan(badan, 0.55, 0.03), batu);
    taruh(gerbang, cincin(0.27, 0.01, 0.72), batuPolos);
    taruh(gerbang, cincin(0.12, 0.05, 0.79), emas);
    kotak(gerbang, 4.16, 0.06, 0.05, emas, 0, 4.77, 0.6);
    for (const s of [-1, 1]) kotak(gerbang, 0.06, 4.75, 0.05, emas, s * 2.05, 2.4, 0.6);
    // Mahkota
    kotak(gerbang, 4.9, 0.16, 0.86, emas, 0, 5.06, 0.32);
    kotak(gerbang, 5.1, 0.3, 1, batuPolos, 0, 5.28, 0.34);
    kotak(gerbang, 4.9, 0.07, 0.9, emas, 0, 5.46, 0.34);
    for (let i = -4; i <= 4; i++) if (i) taruh(gerbang, timbulkan(bintang(0.17), 0.14), batuPolos, i * 0.56, 5.62, 0.3);
    const mahkota = taruh(gerbang, timbulkan(bintang(0.46), 0.16, 0.03), emas, 0, 5.92, 0.28);
    taruh(gerbang, timbulkan(bintang(0.24), 0.05), tua, 0, 5.92, 0.48);
    // Pilar dan lentera
    for (const s of [-1, 1]) {
        const x = s * 2.62;
        kotak(gerbang, 0.78, 0.34, 0.86, batuPolos, x, 0.17, 0.4);
        taruh(gerbang, new CylinderGeometry(0.25, 0.28, 4.1, 28), batuPolos, x, 2.4, 0.42);
        for (const y of [0.42, 1.05, 3.95, 4.45]) taruh(gerbang, new CylinderGeometry(0.33, 0.33, 0.1, 28), emas, x, y, 0.42);
        kotak(gerbang, 0.74, 0.3, 0.8, batuPolos, x, 4.66, 0.42);
        // lentera
        const lx = s * 1.86;
        taruh(gerbang, new CylinderGeometry(0.012, 0.012, 0.62, 6), emas, lx, 4.02, 0.86);
        taruh(gerbang, new CylinderGeometry(0.02, 0.13, 0.13, 6), emas, lx, 3.66, 0.86);
        taruh(gerbang, new CylinderGeometry(0.105, 0.08, 0.26, 6), nyala, lx, 3.46, 0.86).castShadow = false;
        taruh(gerbang, new CylinderGeometry(0.1, 0.06, 0.05, 6), emas, lx, 3.3, 0.86);
        const lampu = new PointLight('#ffd27a', 5, 5, 1.8);
        lampu.position.set(lx, 3.45, 1.3);
        adegan.add(lampu);
    }
    // Anak tangga dan lantai
    kotak(gerbang, 6.4, 0.16, 2.1, tangga, 0, -0.08, 1.0);
    kotak(gerbang, 7.2, 0.16, 2.9, tangga, 0, -0.24, 1.25);
    const lantai = taruh(adegan, new PlaneGeometry(120, 60), bahan('#062a1f', { roughness: 0.7 }), 0, -0.32, 30);
    lantai.rotation.x = -Math.PI / 2;

    // Daun pintu berengsel di kiri dan kanan
    const daunPintu = [-1, 1].map((s) => {
        const g = new Group(), isi = new Group();
        g.position.set(s * L, 0, 0.12);
        isi.scale.x = -s; // daun kanan adalah cermin daun kiri
        g.add(isi);
        const m = [pintu, ukir, emas].map((b) => { const k = b.clone(); k.side = 2; return k; });
        taruh(isi, timbulkan(daun(), 0.13, 0.012), m[0], 0, 0, -0.06);
        const panel = (luar, dalam, y0, y1) => {
            const potong = (i) => { const b = persegi(0.13 + i, y0 + i, L - 0.13 - i, y1 - i); return b; };
            const r = potong(0); r.holes.push(potong(0.045));
            taruh(isi, timbulkan(r, 0.035, 0.012), m[2], 0, 0, 0.075);
            taruh(isi, timbulkan(potong(0.09), 0.025, 0.015), m[1], 0, 0, 0.075);
        };
        panel(0, 0, 0.16, 0.92);
        panel(0, 0, 1.06, 2.1);
        // panel atas mengikuti lengkung
        const atas = (i) => { const q = new Shape(), a = 0.13 + i, b = L - 0.13 - i, y = 2.24 + i, p = 3.52 - i * 1.6; q.moveTo(a, y); q.bezierCurveTo(a + 0.02, y + (p - y) * 0.55, a + (b - a) * 0.52, p - (p - y) * 0.26, b, p); q.lineTo(b, y); q.closePath(); return q; };
        const ra = atas(0); ra.holes.push(atas(0.045));
        taruh(isi, timbulkan(ra, 0.035, 0.012), m[2], 0, 0, 0.075);
        taruh(isi, timbulkan(atas(0.09), 0.025, 0.015), m[1], 0, 0, 0.075);
        // gagang cincin
        taruh(isi, new SphereGeometry(0.06, 20, 14), m[2], L - 0.075, 1.72, 0.12);
        const gelang = taruh(isi, new TorusGeometry(0.115, 0.02, 12, 36), m[2], L - 0.075, 1.61, 0.15);
        adegan.add(g);
        return { g, s, gelang };
    });

    // Cahaya
    adegan.add(new HemisphereLight('#d7f0e2', '#0a2a1e', 1.25));
    const utama = new DirectionalLight('#fff1cf', 3.1);
    utama.position.set(-5.5, 9, 9);
    utama.castShadow = true;
    utama.shadow.mapSize.set(1024, 1024);
    Object.assign(utama.shadow.camera, { left: -6, right: 6, top: 8, bottom: -3, near: 1, far: 26 });
    utama.shadow.bias = -0.0006;
    utama.shadow.normalBias = 0.03;
    adegan.add(utama);
    const dalam = new PointLight('#ffe08a', 0, 9, 1.4); // cahaya dari balik pintu
    dalam.position.set(0, 2, 0.75);
    adegan.add(dalam);

    let jarak = 14, geser = 0.13, tikus = 0, mulai = null, bukaPada = null, hidup = true, tamat, halus = 0;
    const DURASI = 2600;
    const ukur = () => {
        const w = innerWidth, h = innerHeight;
        gambar.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.6));
        gambar.setSize(w, h, false);
        kamera.aspect = w / h;
        const t = Math.tan((kamera.fov * Math.PI) / 360);
        // Tinggi gerbang sekitar separuh layar, dan selalu muat di layar sempit.
        jarak = Math.max(6.4 / 0.56 / (2 * t), 6.6 / 0.92 / (2 * t * kamera.aspect));
    };
    const arah = (e) => { tikus = e.clientX / innerWidth - 0.5; };
    ukur();
    addEventListener('resize', ukur);
    addEventListener('pointermove', arah);

    const bingkai = (kini) => {
        if (!hidup) return;
        mulai ??= kini;
        const a = mulus((kini - mulai) / 3200), b = bukaPada === null ? 0 : (kini - bukaPada) / DURASI;
        halus += (tikus - halus) * 0.06;
        const ayun = mulus(b / 0.62), maju = mulus((b - 0.3) / 0.7);
        const sudut = (antara(-0.62, 0.2, a) + halus * 0.25) * (1 - mulus(b / 0.55));
        const r = antara(jarak * antara(1.12, 1, a), -1.75, maju), y = antara(antara(3.1, 2.5, a), 1.9, mulus(b / 0.7));
        kamera.position.set(Math.sin(sudut) * r, y, Math.cos(sudut) * r);
        kamera.lookAt(0, antara(2.75, 1.9, mulus(b / 0.6)), r < 1 ? -8 : 0);
        // Gerbang sedikit di atas tengah supaya nama yayasan muat di bawahnya
        const g = geser * (1 - mulus(b / 0.6));
        kamera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * g, innerWidth, innerHeight);
        for (const { g: d, s, gelang } of daunPintu) {
            d.rotation.y = -s * ayun * 1.72;
            gelang.rotation.z = b > 0 && b < 0.18 ? Math.sin((b / 0.18) * Math.PI) * 0.7 : 0;
        }
        dalam.intensity = 26 * Math.sin(Math.min(1, b * 1.6) * Math.PI * 0.85);
        mahkota.rotation.z = (kini - mulai) / 6000;
        gambar.render(adegan, kamera);
        if (b >= 1) { hapus(); tamat?.(); return; }
        requestAnimationFrame(bingkai);
    };
    const hapus = () => {
        if (!hidup) return;
        hidup = false;
        removeEventListener('resize', ukur);
        removeEventListener('pointermove', arah);
        adegan.traverse((o) => { o.geometry?.dispose(); });
        gambar.dispose();
        gambar.forceContextLoss();
    };
    gambar.compile(adegan, kamera);
    requestAnimationFrame(bingkai);
    return { buka: () => { bukaPada = performance.now(); return new Promise((r) => { tamat = r; }); }, hapus };
}
window.buatGerbang = buatGerbang;
