import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";

// シーン、カメラ、レンダラーを作成
let scene = new THREE.Scene();
let camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
let renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// カメラの位置を設定
camera.position.set(5, 5, 5);
camera.lookAt(0, 0, 0);

// ライトを追加
const light = new THREE.PointLight(0xffffff, 50, 1000);
light.position.set(3, 3, 3);
scene.add(light);

// 環境光
const ambientLight =new THREE.AmbientLight( 0xffffff, 1 );
scene.add(ambientLight);

// 太陽光
const directionalLight =
    new THREE.DirectionalLight( 0xffffff, 2 );
directionalLight.position.set( 20, 30, 20);

scene.add(directionalLight);


// 座標軸を表示
const axesHelper = new THREE.AxesHelper(20);
scene.add(axesHelper);

// テクスチャを読み込む
const textureLoader = new THREE.TextureLoader();
const wheelTexture = textureLoader.load("./texture.png");


// 車輪クラス
class wheel extends THREE.Object3D {
    constructor(radius, width, segments, color, x, y, z, materialType = "standard", texture = null) {
        super(); //子クラスでconstructor定義の際、thisを使用する前に呼び出す必要あり​
        //メッシュにはgeometryとmaterialが必要​
        this.geometry = new THREE.CylinderGeometry( radius, radius, width, segments );
        
        // テクスチャ・マテリアル
        if (materialType === "wireframe") {
            this.material = new THREE.MeshPhongMaterial({
                color: color,
                wireframe: true
            });
        }
        else if (texture !== null) {
            this.material = new THREE.MeshStandardMaterial({
                map: texture
            });
        }
        else {
            this.material = new THREE.MeshStandardMaterial({
                color: color,
                flatShading: true
            });
        }
        
        this.mesh = new THREE.Mesh( this.geometry, this.material );
        this.position.set(x, y, z); // 内部の自分の位置を移動させる
        this.mesh.rotation.x = Math.PI / 2; // 回転させて横向きにする
        // 自分自身（Group）にメッシュを追加する
        this.add(this.mesh);
    }
    rotateWheel(speed) {
        this.rotation.z += speed;
    }
}

// ToyTrainクラス
class ToyTrain extends THREE.Object3D {

    constructor(texture) {

        super();

        // 円筒
        const cylinderGeometry =
            new THREE.CylinderGeometry(1, 1, 2.5, 32);

        const cylinderMaterial =
            new THREE.MeshPhongMaterial({
                color: 0x00ff00
            });

        const cylinder =
            new THREE.Mesh(
                cylinderGeometry,
                cylinderMaterial
            );

        cylinder.rotation.z = Math.PI / 2;
        cylinder.position.x = 1;

        // コーン
        const coneGeometry =
            new THREE.ConeGeometry(0.3, 0.5, 25);

        const coneMaterial =
            new THREE.MeshPhongMaterial({
                color: 0x663333
            });

        const cone =
            new THREE.Mesh(
                coneGeometry,
                coneMaterial
            );

        cone.rotation.x = Math.PI;
        cone.position.y = 1;

        // 車体
        const cubeGeometry =
            new THREE.BoxGeometry(1.5, 3, 2);

        const cubeMaterial =
            new THREE.MeshPhongMaterial({
                color: 0x0000ff
            });

        const cube =
            new THREE.Mesh(
                cubeGeometry,
                cubeMaterial
            );

        cube.position.x = 3;

        // 大車輪
        this.bigWheel1 =
            new wheel(
                0.9, 0.3, 32,
                0xff0000,
                3, -1.3, 1.2,
                "wireframe"
            );

        this.bigWheel2 =
            new wheel(
                0.9, 0.3, 32,
                0xff0000,
                3, -1.3, -1.2,
                "wireframe"
            );

        // 小車輪
        this.smallWheel1 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                0.2, -1.1, -1
            );

        this.smallWheel2 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                0.2, -1.1, 1
            );

        this.smallWheel3 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                1.5, -1.1, -1,
                "standard",
                texture
            );

        this.smallWheel4 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                1.5, -1.1, 1,
                "standard",
                texture
            );

        // ToyTrainに部品追加
        this.add(cylinder);
        this.add(cone);
        this.add(cube);

        this.add(this.bigWheel1);
        this.add(this.bigWheel2);

        this.add(this.smallWheel1);
        this.add(this.smallWheel2);
        this.add(this.smallWheel3);
        this.add(this.smallWheel4);

        // 自転中心
        const customPivot =
            new THREE.Vector3(2.0, 0, 0);

        this.children.forEach((child) => {

            child.position.sub(customPivot);

            this.rotation.y = -Math.PI / 2;
        });

    }

    update() {

        this.bigWheel1.rotateWheel(0.05);
        this.bigWheel2.rotateWheel(0.05);

        this.smallWheel1.rotateWheel(0.05);
        this.smallWheel2.rotateWheel(0.05);
        this.smallWheel3.rotateWheel(0.05);
        this.smallWheel4.rotateWheel(0.05);

    }
}

// グループを作成 
const toytrain =
    new ToyTrain(
        wheelTexture
    );


// =====================
// RailGroup
// =====================
const railGroup = new THREE.Group();

// レール設定
const railRadius = 10;
const railWidth = 1.5;
const innerRadius = railRadius - railWidth / 2;
const outerRadius = railRadius + railWidth / 2;

// レールマテリアル
const railMaterial = new THREE.MeshStandardMaterial({
    color: 0x777777,
    roughness: 0.4,
    metalness: 0.2
});

// 内側レール
const innerRail = new THREE.Mesh(
    new THREE.TorusGeometry(innerRadius, 0.03, 12, 128),
    railMaterial
);

innerRail.rotation.x = Math.PI / 2;

// 外側レール
const outerRail = new THREE.Mesh(
    new THREE.TorusGeometry(outerRadius, 0.03, 12, 128),
    railMaterial
);

outerRail.rotation.x = Math.PI / 2;

railGroup.add(innerRail);
railGroup.add(outerRail);

// 枕木
// 枕木の形状
const sleeperGeometry = new THREE.BoxGeometry(
    0.3,  // 幅
    0.2,  // 高さ
    1.5   // 長さ
);

// 枕木の材質
const sleeperMaterial = new THREE.MeshStandardMaterial({
    color: 0x79502b
});

// 枕木の原型
const sleeperTemplate = new THREE.Mesh(
    sleeperGeometry,
    sleeperMaterial
);

// 枕木をまとめるGroup
const sleepersGroup = new THREE.Group();

// 30本の枕木を配置
for (let i = 0; i < 30; i++) {

    // 回転の中心となるGroup
    const pivot = new THREE.Group();

    // 枕木を複製
    const sleeper = sleeperTemplate.clone();

    // 円の中心から9.5離れた位置に置く
    sleeper.position.set(0, 0, 10);

    pivot.add(sleeper);

    // 12度ずつ回転
    pivot.rotation.y = i * Math.PI * 2 / 30;

    sleepersGroup.add(pivot);
}

railGroup.add(sleepersGroup);

scene.add(railGroup);


const orbitGroup =
    new THREE.Group();

orbitGroup.add(toytrain);

// レールの上
toytrain.position.set(
    railRadius,
    2,
    0
);

scene.add(orbitGroup);

// 草原
 const grassGeometry = new THREE.PlaneGeometry(100, 100);
 const grassMaterial = new THREE.MeshStandardMaterial({
 color: 0x78b85a,
 roughness: 1
 });

 const grassland = new THREE.Mesh(grassGeometry, grassMaterial);

// Lay the plane horizontally
 grassland.rotation.x = -Math.PI / 2;//そのままだとXZ平面に立ってしまうので横に寝かせる。​
 grassland.position.y = -0.1; //レールの下になるよう、各員調整して下さい。​

 scene.add(grassland);


// 川
 const riverShape = new THREE.Shape();
 riverShape.moveTo(-50, 10);
 riverShape.bezierCurveTo( -30, 20, -20, 0, -5, 5 );
 riverShape.bezierCurveTo( 10, 10, 20, 25, 35, 15 );
 riverShape.bezierCurveTo( 45, 10, 50, 5, 55, 5 );
 riverShape.lineTo(55, -3);
 riverShape.bezierCurveTo( 35, 0, 20, 15, 5, -2 );
 riverShape.bezierCurveTo( -10, -15, -25, -8, -50, 2 );
 riverShape.closePath();

 // River geometry​
 const riverGeometry = new THREE.ShapeGeometry(riverShape);
 const riverMaterial = new THREE.MeshStandardMaterial({color: 0x45b9e8,roughness: 0.3,side: THREE.DoubleSide });
 const river = new THREE.Mesh( riverGeometry, riverMaterial );

 // Place the river horizontally ​
 river.rotation.x = -Math.PI / 2;//横に寝かせる​
 river.position.y = -0.05;//各員調整の事​

 scene.add(river);


// 鉄橋
const bridge = new THREE.Group();

// Bridge deck
const deckGeometry = new THREE.BoxGeometry(13.5, 0.5, 6);
const deckMaterial = new THREE.MeshStandardMaterial({ color: 0x795438, });
const deck = new THREE.Mesh(deckGeometry, deckMaterial);
deck.position.y = 1.5;

bridge.add(deck);

// Bridge side rails
const railGeometry = new THREE.BoxGeometry(13.5, 0.8, 0.3);
//const railMaterial = new THREE.MeshStandardMaterial({ color: 0x573923, });
const rail1 = new THREE.Mesh(railGeometry, railMaterial);
rail1.position.set(0, 2.0, -2.8);

bridge.add(rail1);

const rail2 = new THREE.Mesh(railGeometry, railMaterial);
rail2.position.set(0, 2.0, 2.8);

bridge.add(rail2);

// Bridge pillars
const pillarGeometry = new THREE.BoxGeometry(0.8, 2, 0.8);
const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0x8b8174, });
for (let x = -6; x <= 6; x += 12) {
  for (let z = -1.5; z <= 1.5; z += 3) {
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    pillar.position.set(x, 0.5, z);
    bridge.add(pillar);
  }
}

scene.add(bridge);

bridge.position.y = -1.7;

// グリッド
const gridHelper = new THREE.GridHelper(
    200,
    40,
    0x444444, 0x999999 );
gridHelper.position.y = -1.65;
scene.add(gridHelper)


// アニメーション 
function animate() {

    requestAnimationFrame(animate);

    orbitGroup.rotation.y += 0.01;

    toytrain.update();

    controls.update();

    renderer.render(scene, camera);
}

// OrbitControlsを追加​
const controls = new OrbitControls(camera, renderer.domElement);
const transformControls = new TransformControls( camera, renderer.domElement );
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener(
    "pointerdown",
    (event) => {
        mouse.x =
            (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y =
            -(event.clientY / window.innerHeight) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects =
            raycaster.intersectObject(
                bridge,
                true
            );
        if (intersects.length > 0) {
            transformControls.attach(bridge);
        } else {
            transformControls.detach();
        }
    }
);

scene.add(transformControls.getHelper());
window.addEventListener("keydown", (event) => {
    if (event.key === "g") {
        transformControls.setMode("translate");
    }
    if (event.key === "r") {
        transformControls.setMode("rotate");
    }
});

transformControls.addEventListener(
    "dragging-changed",
    function(event){
        controls.enabled =
            !event.value;
    }
);


transformControls.addEventListener(
    "mouseUp",
    function () {
        console.log(
            "Position:",
            bridge.position.x,
            bridge.position.y,
            bridge.position.z
        );
        console.log(
            "Rotation:",
            bridge.rotation.x,
            bridge.rotation.y,
            bridge.rotation.z
        );
    }
);

scene.add(bridge);

bridge.position.set(
    -8.4576924714929 , -1.765474551774501, 1.7505251725916793
);

bridge.rotation.y = -1.3450408932699494;

controls.enableDamping = true;
controls.dampingFactor = 0.05;

animate();
