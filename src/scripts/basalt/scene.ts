import {
	AmbientLight,
	BufferGeometry,
	DirectionalLight,
	DoubleSide,
	Float32BufferAttribute,
	Group,
	IcosahedronGeometry,
	Mesh,
	MeshStandardMaterial,
	OrthographicCamera,
	Scene,
	ShaderMaterial,
	Uint32BufferAttribute,
	WebGLRenderer,
} from "three";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";
import type { BasaltModel } from "./types";

export const noise: ImprovedNoise = new ImprovedNoise();

export const DEPTH = 0.395;
export const RESTING_GAP = 0.085;
export const ORIGIN_Y = 1.26;

export interface CachedStratum {
	readonly positions: Float32Array;
	readonly faults: Float32Array;
	readonly indices: Uint32Array;
}

export interface CachedChip {
	readonly hot: boolean;
	readonly position: readonly [number, number, number];
	readonly scale: readonly [number, number, number];
	readonly rotation: readonly [number, number, number];
}

export interface BasaltSceneData {
	readonly strata: readonly CachedStratum[];
	readonly chips: readonly CachedChip[];
	readonly extent: number;
	readonly baseRotation: readonly [number, number];
	readonly hasCaldera: boolean;
}

const vertexShader = `
attribute vec4 fault;
varying vec4 vFault;
varying vec3 vPoint, vEye;
void main(){
  vFault=fault;
  vPoint=position;
  vec4 mv = modelViewMatrix*vec4(position,1.);
  vEye=mv.xyz;
  gl_Position=projectionMatrix*mv;
}`;

const fragmentShader = `
varying vec4 vFault;
varying vec3 vPoint,vEye;
uniform float selectedBand;
uniform bool darkMode;
uniform bool hasCaldera;
float hash(vec2 p){
  vec3 q = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 a=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
             mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),f.x),f.y);
}
void main(){
  vec3 n=normalize(cross(dFdx(vEye),dFdy(vEye)));
  vec2 uv=vec2(vPoint.x+vPoint.z*.69,vPoint.y+vPoint.z*.59);
  float grit=noise(uv*196.);
  float body=noise(uv*5.)*.52+noise(uv*18.)*.27+noise(uv*50.)*.13+grit*.08;
  float grain=hash(floor(uv*420.));
  float key=max(0.,dot(n,normalize(vec3(-.74,1.,.49))));
  float rim=1.-abs(n.z);
  float sun=pow(max(0.,dot(n,normalize(vec3(-.44,.78,.63)))),8.);
  vec3 rock=vec3(.069,.074,.079)+vec3(.19,.194,.201)*key
    + .126*sun+.056*pow(rim,3.)+vec3(.03*max(0.,n.x));
  rock *= clamp(.17+body*1.35+grit*.43+(grain-.5)*.39,.31,1.65);
  rock *= .58+.42*smoothstep(-1.34,-.92,vPoint.y);
  if(darkMode) rock+=vec3(.29,.38,.48)*rim*rim*vFault.w;
  float dist=min(vFault.x,vFault.y);
  float flow=clamp(1.35*noise(uv*3.6)+.56*noise(uv*13.)+.28*selectedBand,.11,1.);
  float crack=abs(noise(uv*4.+.18*noise(uv*39.))-.51);
  float streak=(1.-smoothstep(.002,.026,crack)) * smoothstep(.59,.87,noise(uv*5.+32.));
  float light=dist-(body-.47)*.074;
  float line=1.-smoothstep(.001,.014+.015*selectedBand,light);
  float ember=flow*line + pow(flow,3.)*exp(-dist*16.)*.33 + .74*streak;
  if (vFault.z>0.01 && vFault.z<.2) ember *= .44;
  if(hasCaldera && vPoint.y>1.02) ember=max(ember,1.06*(1.-smoothstep(.18,.4,length(vPoint.xz))));
  if(vFault.z>.5) ember=max(ember,vFault.z+.165*body);
  vec3 lava=vec3(1.65,.25,.025)*ember + vec3(.29,.39,.08)*pow(ember,4.);
  gl_FragColor=vec4(rock*(1.-min(1.,ember)) + lava,1.);
}`;

export function createSeededRandom(initialSeed = 293): () => number {
	let seed = initialSeed;
	return () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
}

function geometryFromCache(data: CachedStratum): BufferGeometry {
	const geo = new BufferGeometry();
	geo.setAttribute("position", new Float32BufferAttribute(data.positions, 3));
	geo.setAttribute("fault", new Float32BufferAttribute(data.faults, 4));
	geo.setIndex(new Uint32BufferAttribute(data.indices, 1));
	return geo;
}

export function createBasaltScene(canvas: HTMLCanvasElement, data: BasaltSceneData): BasaltModel {
	const renderer = new WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		preserveDrawingBuffer: true,
	});
	const { extent, baseRotation, hasCaldera } = data;
	const camera = new OrthographicCamera(-extent, extent, extent, -extent, 0.1, 30);
	camera.position.z = 9;
	const scene = new Scene();
	const group = new Group();
	scene.add(group, new AmbientLight(0xffffff, 0.55));
	const sun = new DirectionalLight(0xffffff, 2.4);
	sun.position.set(-4, 5, 2);
	scene.add(sun);

	const isDark = () => document.documentElement.dataset.theme === "dark";
	const darkMode = { value: isDark() };
	const bands = data.strata.map((stratum) => {
		const material = new ShaderMaterial({
			vertexShader,
			fragmentShader,
			side: DoubleSide,
			uniforms: {
				darkMode,
				hasCaldera: { value: hasCaldera },
				selectedBand: { value: 0 },
			},
		});
		const mesh = new Mesh(geometryFromCache(stratum), material);
		group.add(mesh);
		return mesh;
	});

	const chipGeometry = new IcosahedronGeometry(1, 0);
	const chipMaterial = new MeshStandardMaterial({
		color: 0x343539,
		flatShading: true,
	});
	chipMaterial.onBeforeCompile = (shader) => {
		shader.uniforms.darkMode = darkMode;
		const fragment = shader.fragmentShader.replace(
			"#include <opaque_fragment>",
			`if (darkMode) {
				float rim = 1. - abs(normal.z);
				outgoingLight += vec3(.13, .20, .29) * rim * rim;
			}
			#include <opaque_fragment>`,
		);
		shader.fragmentShader = `uniform bool darkMode;\n${fragment}`;
	};
	const hotMaterial = new MeshStandardMaterial({ color: 0xff490a, emissive: 0xff4306 });
	for (const item of data.chips) {
		const chip = new Mesh(chipGeometry, item.hot ? hotMaterial : chipMaterial);
		chip.position.set(item.position[0], item.position[1], item.position[2]);
		chip.scale.set(item.scale[0], item.scale[1], item.scale[2]);
		chip.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2]);
		group.add(chip);
	}

	const themeObserver = new MutationObserver(() => {
		darkMode.value = isDark();
		renderer.render(scene, camera);
	});
	themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

	return {
		resize(): void {
			if (!canvas.clientWidth || !canvas.clientHeight) return;
			const size = Math.min(
				1350,
				Math.round(canvas.clientWidth * Math.max(1.45, devicePixelRatio)),
			);
			renderer.setSize(size, size, false);
		},
		draw(yaw: number, pitch: number, levels: number[]): void {
			group.rotation.set(baseRotation[0] + pitch, baseRotation[1] + yaw, 0, "XYZ");
			bands.forEach((band, i) => {
				// Only translate the selected piece. Its geometry and scale stay fixed.
				const amount = Math.max(0, Math.min(1, levels[i] ?? 0));
				const outward = i === 0 ? -1 : i === bands.length - 1 ? 1 : 0;
				band.position.y = (i - 1.5) * RESTING_GAP + outward * 0.065 * amount;
				band.position.z = 0.08 * amount;
				band.material.uniforms.selectedBand.value = amount;
			});
			renderer.render(scene, camera);
		},
		dispose(): void {
			themeObserver.disconnect();
			for (const layer of bands) {
				layer.geometry.dispose();
				layer.material.dispose();
			}
			chipGeometry.dispose();
			chipMaterial.dispose();
			hotMaterial.dispose();
			renderer.dispose();
		},
	};
}
