/*
 * GlassCapsule — a Framer code component.
 *
 * Original work. Replace this line with your own name and license, e.g.
 * "Copyright (c) 2026 <Your Name>. All rights reserved." or an MIT notice.
 *
 * A glowing little character sealed in a glass capsule (8 face styles,
 * 4 mouths, hover and press reactions): the upper half is
 * clear, the lower half frosted, and the two meet at a tilted seam. The
 * character turns to look at the cursor and blinks; the capsule leans.
 *
 * Rendering: one WebGL fragment shader, orthographic, per pixel.
 *   - the glass refracts once (IOR 1.5) and the ray continues into the cavity
 *   - Fresnel reflections of a procedural studio made of three soft area lights
 *   - frosted half = a milky, light-scattering shade over a blurred core glow
 *   - the seam is the intersection of a cut plane with the shell
 *
 * Framer notes:
 *   - useIsStaticRenderer(): renders a single frame (no loop) on the canvas
 *     and in exports, as Framer recommends for WebGL components.
 *   - Colors accept Framer color tokens (resolved through the browser).
 *   - Page-follow is switched off while editing on the canvas.
 */"use client";import{jsx as _jsx,jsxs as _jsxs}from"react/jsx-runtime";import{addPropertyControls,ControlType,RenderTarget,useIsStaticRenderer}from"framer";import{useEffect,useRef,useState}from"react";const FACE_ID={none:0,dots:1,happy:2,sleepy:3,wink:4,big:5,robot:6,cyclops:7};const MOUTH_ID={none:0,smile:1,o:2,flat:3};const DEFAULTS={face:"dots",mouth:"none",reactions:true,background:"#05060A",coreColor:"#FF6A3D",scale:90,frost:5,follow:"frame",reach:10,lean:10,blink:10,floatAmount:15,quality:"medium",ariaLabel:"Glass capsule with a glowing character inside"};/** One source of truth: the code and the property controls both read this. */const ADV={restX:8,restY:6,maxTurn:36,seamAngle:60,seamTilt:62,seamOffset:-4,wall:8,coreSize:56,eyeSpacing:40,eyeSize:9,eyeColor:"#FFF6EC",inkColor:"#2B0F08",lightAngle:0,gloss:100,coreGloss:22,glow:100,grain:100,followMs:100,blinkMs:140};/* ------------------------------------------------------------ shaders */const VERT=`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;const FRAG=`
uniform vec2  uCenter;    // capsule centre, device px
uniform float uRadius;    // capsule radius, device px
uniform vec3  uSplit;     // seam plane normal (toward the clear half)
uniform float uSplitD;    // seam plane offset
uniform float uWall;      // inner radius of the glass wall
uniform vec3  uCoreC;     // core centre
uniform float uCoreR;     // core radius
uniform mat3  uRot;       // core local -> view
uniform vec3  uEye;       // half gap (rad), eye radius (rad), openness
uniform vec3  uCore;      // core colour (linear)
uniform vec3  uEyeCol;
uniform vec3  uBg;
uniform vec3  uInk;      // pupils and mouth
uniform float uFaceType; // 0 none, 1 dots, 2 happy, 3 sleepy, 4 wink, 5 big, 6 robot, 7 cyclops
uniform float uMouth;    // 0 none, 1 smile, 2 o, 3 flat
uniform float uHappy;    // hover: eyes ease into arcs
uniform float uSurprise; // press: eyes widen, mouth opens
uniform vec2  uPupil;    // pupil offset, -1..1
uniform float uCoreGloss;
uniform float uFrost;     // 0 clear .. 1 frosted .. 2 milk
uniform float uGloss;
uniform float uGlow;
uniform float uGrain;
uniform float uBoost;     // brightness pulse of the core
uniform vec2  uLight;     // cos / sin of the studio roll
uniform float uDpr;
uniform float uTime;

const float IOR = 1.5;
const float LIP = 0.035;

float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
}

float fres(float c) {
    c = clamp(c, 0.0, 1.0);
    return 0.04 + 0.96 * pow(1.0 - c, 5.0);
}

/* A rectangular soft area light seen through direction R. */
float areaLight(vec3 R, vec3 L, vec3 Uh, float hl, float hw, float soft) {
    vec3 U = normalize(Uh - L * dot(Uh, L));
    vec3 S = cross(L, U);
    float c = dot(R, L);
    if (c <= 0.05) return 0.0;
    // smoothstep with equal edges is undefined, so never let the skirt reach zero
    soft = max(soft, 0.02);
    float a = dot(R, U) / c;
    float b = dot(R, S) / c;
    return smoothstep(hl + soft, hl - soft, abs(a)) * smoothstep(hw + soft, hw - soft, abs(b));
}

/* The studio: three soft boxes and a faint ambient. */
vec3 env(vec3 R, float soft) {
    R.xy = vec2(uLight.x * R.x + uLight.y * R.y, -uLight.y * R.x + uLight.x * R.y);
    float s = 0.0;
    s += areaLight(R, normalize(vec3(0.55, 0.65, 0.55)), vec3(-0.7, 0.7, 0.0), 0.45, 0.10, soft);
    s += 0.7 * areaLight(R, normalize(vec3(0.85, 0.20, 0.50)), vec3(0.0, 1.0, 0.0), 0.50, 0.07, soft);
    s += 0.5 * areaLight(R, normalize(vec3(-0.60, 0.50, 0.60)), vec3(0.7, 0.7, 0.0), 0.30, 0.06, soft);
    vec3 c = vec3(1.0, 0.99, 0.97) * 14.0 * s;
    c += vec3(0.85, 0.90, 1.0) * 0.05 * (0.5 + 0.5 * R.y);
    return c;
}

vec2 sphereHit(vec3 ro, vec3 rd, vec3 c, float r) {
    vec3 oc = ro - c;
    float b = dot(oc, rd);
    float h = b * b - (dot(oc, oc) - r * r);
    if (h < 0.0) return vec2(-1.0);
    h = sqrt(h);
    return vec2(-b - h, -b + h);
}

/* Glow of the frosted half, like a lampshade lit from outside. */
float frostLight(vec3 P) {
    vec3 n = normalize(P);
    float k = max(dot(n, normalize(vec3(-0.9, -0.2, 0.35))), 0.0);
    float b = max(dot(n, normalize(vec3(0.5, -0.6, -0.6))), 0.0);
    return 0.03 + 0.9 * k * k * k + 0.35 * b * b;
}

/* ------------------------------------------------------------- core */

/* Soft ellipse coverage, q and r in radians. */
float ell(vec2 q, vec2 r, float pa) {
    return smoothstep(pa, -pa, (length(q / r) - 1.0) * min(r.x, r.y));
}

/* A happy "^" eye: the upper arc of a ring. */
float arcEye(vec2 q, float r0, float pa) {
    vec2 c = vec2(0.0, -0.5 * r0);
    float d = abs(length(q - c) - r0 * 1.05);
    float t = 0.26 * r0;
    return smoothstep(t + pa, t - pa, d) * smoothstep(-pa, pa, q.y - c.y);
}

vec3 shadeCore(vec3 P, vec3 rd, float px) {
    vec3 N = normalize(P - uCoreC);
    vec3 nl = N * uRot;
    vec3 albedo = uCore;
    float eye = 0.0;

    if (uFaceType > 0.5 && nl.z > 0.36) {
        float lon = atan(nl.x, nl.z);
        float lat = asin(clamp(nl.y, -1.0, 1.0));
        float cl = cos(lat);
        float pa = px / uCoreR * 1.2;
        float t = uFaceType;
        float sideS = lon < 0.0 ? -1.0 : 1.0;
        float cx = t > 6.5 ? 0.0 : sideS * uEye.x;
        vec2 q = vec2((lon - cx) * cl, lat);
        float r0 = uEye.y * (1.0 + 0.35 * uSurprise);
        float open = uEye.z;
        float cov = 0.0;
        float pup = 0.0;
        float eyeR = r0;

        if (t < 1.5) {
            cov = ell(q, vec2(r0, r0 * max(open, 0.12)), pa);
        } else if (t < 2.5) {
            cov = arcEye(q, r0, pa);
        } else if (t < 3.5) {
            // sleepy: a lid sinks over the eye
            float lid = r0 * (open * 1.5 - 0.9);
            cov = ell(q, vec2(r0), pa) * smoothstep(lid + pa, lid - pa, q.y);
        } else if (t < 4.5) {
            // wink: the right eye is an arc
            cov = sideS > 0.0 ? arcEye(q, r0, pa) : ell(q, vec2(r0, r0 * max(open, 0.12)), pa);
        } else if (t < 5.5 || t > 6.5) {
            // big eyes and cyclops: a white eye with a pupil that follows the cursor
            float R = r0 * (t > 6.5 ? 1.9 : 1.45);
            eyeR = R;
            cov = ell(q, vec2(R, R * max(open, 0.12)), pa);
            float pr = R * 0.5;
            vec2 off = uPupil * (R - pr) * 0.85;
            pup = smoothstep(pr + pa, pr - pa, length(q - off)) * cov;
        } else {
            // robot: rounded rectangles
            vec2 hb = vec2(r0 * 1.15, r0 * 0.85 * max(open, 0.1));
            float rad = 0.35 * r0;
            float d = length(max(abs(q) - hb + rad, 0.0)) - rad;
            cov = smoothstep(pa, -pa, d);
            eyeR = r0 * 1.1;
        }

        // hover: every eye eases into a happy arc
        if (uHappy > 0.001) {
            cov = mix(cov, arcEye(q, min(eyeR, r0 * 1.4), pa), uHappy);
            pup *= 1.0 - uHappy;
        }

        // mouth
        float mouth = 0.0;
        float mAlpha = max(step(0.5, uMouth), uSurprise);
        if (mAlpha > 0.001) {
            float mt = uSurprise > 0.5 ? 2.0 : uMouth;
            float w = r0 * 1.1;
            float tt = 0.2 * uEye.y;
            vec2 qm = vec2(lon * cl, lat + eyeR + 0.17);
            if (mt < 1.5) {
                vec2 c = vec2(0.0, w * 0.55);
                vec2 p2 = vec2(qm.x, (qm.y - c.y) * 1.7);
                float d = abs(length(p2) - w);
                mouth = smoothstep(tt + pa, tt - pa, d) * smoothstep(pa, -pa, p2.y);
            } else if (mt < 2.5) {
                mouth = ell(qm, vec2(w * 0.45, w * 0.6), pa);
            } else {
                float d = length(vec2(max(abs(qm.x) - w * 0.5, 0.0), qm.y)) - tt;
                mouth = smoothstep(pa, -pa, d);
            }
            mouth *= mAlpha;
        }

        albedo = mix(albedo, uEyeCol, cov);
        albedo = mix(albedo, uInk, max(pup, mouth));
        eye = max(cov, mouth);
    }

    vec3 Lk = normalize(vec3(0.5, 0.7, 0.5));
    float d = clamp((dot(N, Lk) + 0.5) / 1.5, 0.0, 1.0);
    vec3 c = albedo * (0.55 + 0.65 * d);
    // the character glows a little from within
    c += uCore * 0.25 * (1.0 - eye);
    // soft sheen toward the lit rim
    float rim = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.5);
    c += vec3(0.25) * rim * (0.5 + 0.5 * N.y) * (1.0 - eye);
    // studio reflection
    vec3 R = reflect(rd, N);
    float F = fres(dot(-rd, N));
    c += env(R, 0.22) * F * 0.5 * uCoreGloss * uGloss;
    return c * uBoost;
}

/* -------------------------------------------------------- back wall */

vec3 backWall(vec3 Pw, vec3 rd) {
    vec3 Nin = -Pw / uWall;
    float side = dot(uSplit, Pw) - uSplitD;
    float fm = smoothstep(0.015, -0.015, side) * min(uFrost, 1.0);
    float F = fres(dot(-rd, Nin));
    vec3 clear = uBg * 0.85 + env(reflect(rd, Nin), 0.05) * F * 0.5 * uGloss;
    float g = smoothstep(0.25, 0.8, 1.0 - abs(dot(rd, Nin)));
    clear += vec3(0.004, 0.0045, 0.006) + vec3(0.035, 0.040, 0.050) * g * g;
    if (fm <= 0.0) return clear;
    float kl = max(dot(normalize(Pw), normalize(vec3(-0.6, -0.3, 0.45))), 0.0);
    vec3 frosted = vec3(0.82, 0.86, 0.95) * (0.05 + 0.35 * kl * kl);
    return mix(clear, frosted, fm);
}

/* ------------------------------------------------------------- main */

void main() {
    float px = 1.0 / uRadius;
    vec2 p = (gl_FragCoord.xy - uCenter) * px;
    float r = length(p);
    vec3 rd = vec3(0.0, 0.0, -1.0);

    // bloom round the silhouette
    float x = max(r - 1.0, 0.0);
    vec3 halo = vec3(0.90, 0.94, 1.0) * (0.10 * exp(-x / 0.006) + 0.03 * exp(-x / 0.025)) * uGlow;

    vec3 col = uBg;
    float cov = 1.0 - smoothstep(1.0 - px, 1.0 + px, r);

    if (cov > 0.0) {
        float rr = min(r, 0.99999);
        vec3 P0 = vec3(p, sqrt(1.0 - rr * rr));
        vec3 N0 = P0;
        float Fo = fres(N0.z);
        vec3 refl = env(reflect(rd, N0), 0.10) * Fo * 0.9 * uGloss;

        float side = dot(uSplit, P0) - uSplitD;
        float fm = smoothstep(0.015, -0.015, side) * min(uFrost, 1.0);
        float thick = max(uFrost - 1.0, 0.0);

        // one refraction at the outer surface; the ray runs on into the cavity
        vec3 r1 = refract(rd, N0, 1.0 / IOR);
        vec3 inner;
        float coreZ = -9.0;

        vec2 hb = sphereHit(P0, r1, uCoreC, uCoreR);
        if (hb.x > 0.0) {
            vec3 Pb = P0 + r1 * hb.x;
            coreZ = Pb.z;
            inner = shadeCore(Pb, r1, px);
        } else {
            vec2 hw = sphereHit(P0, r1, vec3(0.0), uWall);
            vec3 Pw = hw.y > 0.0 ? P0 + r1 * hw.y : P0 + r1 * 0.5;
            inner = backWall(Pw, r1);
        }
        inner *= vec3(0.96, 0.975, 0.985);

        // frosted front: the cavity blurs into a soft glow, milkier toward the rim
        if (fm > 0.0) {
            vec3 oc = uCoreC - P0;
            float tc = max(dot(oc, r1), 0.0);
            float dist = length(oc - r1 * tc);
            float glow = smoothstep(uCoreR + 0.30, uCoreR - 0.20, dist);
            vec3 behind = mix(inner * 0.4, uCore * 0.7, glow);
            float milk = pow(smoothstep(0.85 + 0.15 * thick, 0.20, N0.z), 1.6 - 0.8 * thick);
            float scatter = (0.10 + frostLight(P0)) * (0.10 + 0.90 * milk);
            vec3 frosted = behind * (1.0 - milk * 0.8) + vec3(0.85, 0.89, 0.97) * scatter;
            inner = mix(inner, frosted, fm);
        }

        // glass edge: a bright band just inside the silhouette, strongest on the lit side
        float b = smoothstep(uWall, 1.0, r);
        float lit = 0.4 + 0.6 * smoothstep(-0.6, 0.8, dot(p / max(r, 1e-4), vec2(0.55, 0.83)));
        inner += vec3(0.75, 0.85, 1.0) * 0.22 * pow(b, 1.5) * lit;
        inner += vec3(0.85, 0.89, 0.97) * 0.25 * b * fm;

        col = inner * (1.0 - Fo) + refl;

        // the seam: where the cut plane meets the glass
        float g = length(uSplit.xy - uSplit.z * p / max(P0.z, 0.08));
        float ds = max(g * px, 1e-4);
        float lw = 1.6 * ds;
        float lip = smoothstep(LIP, LIP * 0.2, abs(side));
        float line = smoothstep(lw, 0.0, abs(side));
        col += vec3(0.10, 0.12, 0.15) * lip;
        col = mix(col, vec3(0.95, 0.97, 1.0) * 1.4, line * 0.9);

        // the far side of the seam, seen through the clear half only
        if (coreZ < -8.0) {
            vec3 Pk = vec3(p, -P0.z);
            float sideB = dot(uSplit, Pk) - uSplitD;
            float lineB = smoothstep(lw, 0.0, abs(sideB)) * 0.35 * (1.0 - fm * 0.7);
            col = mix(col, vec3(0.9, 0.94, 1.0), lineB);
        }
    }

    col = mix(uBg + halo, col, cov);

    col = col / (1.0 + 0.25 * col);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    // film grain at a fixed CSS-pixel size
    vec2 gp = floor(gl_FragCoord.xy / max(uDpr, 1.0));
    col += (hash13(vec3(gp, uTime)) - 0.5) * (4.0 / 255.0) * uGrain;
    gl_FragColor = vec4(col, 1.0);
}
`;const DEG=Math.PI/180;/** Capsule diameter at Scale 100, as a share of the frame's shorter side. */const FIT=.76;const DPR_CAP=2;const QUALITY={low:{scale:.6,maxPx:900},medium:{scale:.85,maxPx:1300},high:{scale:1,maxPx:1800}};let probeCtx;/**
 * Resolve any CSS colour - hex, rgb(), hsl(), oklch(), or a Framer token such
 * as var(--token-...) - to linear RGB. The browser does the parsing: the value
 * is applied to a probe element (so variables resolve in context), read back
 * as a computed colour, then painted to a 1px canvas and read as pixels.
 */function resolveLinear(host,css){let r=0,g=0,b=0;try{const probe=document.createElement("span");probe.style.color=css;probe.style.display="none";host.appendChild(probe);const computed=getComputedStyle(probe).color;host.removeChild(probe);if(probeCtx===undefined){probeCtx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});}if(probeCtx){probeCtx.clearRect(0,0,1,1);probeCtx.fillStyle="#000";probeCtx.fillStyle=computed||"#000";probeCtx.fillRect(0,0,1,1);const d=probeCtx.getImageData(0,0,1,1).data;r=d[0]/255;g=d[1]/255;b=d[2]/255;}}catch(e){// fall through to black
}return[Math.pow(r,2.2),Math.pow(g,2.2),Math.pow(b,2.2)];}function compile(gl,type,src){const sh=gl.createShader(type);if(!sh)return null;gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;}function rotX(v,a){const c=Math.cos(a),s=Math.sin(a);return[v[0],c*v[1]-s*v[2],s*v[1]+c*v[2]];}function rotY(v,a){const c=Math.cos(a),s=Math.sin(a);return[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]];}const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));/* ----------------------------------------------------------- component *//**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 800
 * @framerIntrinsicHeight 800
 * @framerDisableUnlink
 */export default function GlassCapsule({face=DEFAULTS.face,mouth=DEFAULTS.mouth,reactions=DEFAULTS.reactions,background=DEFAULTS.background,coreColor=DEFAULTS.coreColor,scale=DEFAULTS.scale,frost=DEFAULTS.frost,follow=DEFAULTS.follow,reach=DEFAULTS.reach,lean=DEFAULTS.lean,blink=DEFAULTS.blink,floatAmount=DEFAULTS.floatAmount,quality=DEFAULTS.quality,ariaLabel=DEFAULTS.ariaLabel,advanced,style}){const hostRef=useRef(null);const canvasRef=useRef(null);const[failed,setFailed]=useState(false);// Framer asks animated WebGL components to stay still on the canvas and in exports.
const isStatic=useIsStaticRenderer();const isCanvas=RenderTarget.current()===RenderTarget.canvas;// Live prop mirror: the render loop reads this, so changing a control
// never tears down the GL context.
const props={face,mouth,reactions,background,coreColor,scale,frost,follow,reach,lean,blink,floatAmount,quality,isStatic,isCanvas,adv:{...ADV,...advanced}};const propsRef=useRef(props);propsRef.current=props;useEffect(()=>{const host=hostRef.current;const canvas=canvasRef.current;if(!host||!canvas)return;let disposed=false;let raf=0;let gl=null;let program=null;let buffer=null;let uni={};let onScreen=true;let pageVisible=true;let reduceMotion=false;// size comes from the ResizeObserver only, so the loop never forces layout
let cssW=Math.max(1,host.clientWidth);let cssH=Math.max(1,host.clientHeight);let dpr=1;let adapt=1;const pointer={x:0,y:0,u:.5,v:.5,active:false,over:false,down:false,moved:false,lastMove:-1e9};let rectDirty=true;// eased state
let yaw=ADV.restX*DEG;let pitch=ADV.restY*DEG;let leanX=0;let leanY=0;let open=1;let boost=1;let happy=0;let surprise=0;let pupX=0;let pupY=0;let nextBlink=1.8;let blinkT=-1;let clock=0;let lastNow=0;// pacing
let lastDraw=-1e9;let drawnFor=null;let colorsFor=null;let forceDraw=true;let slow=0;let fast=0;let drewLast=false;const rot=new Float32Array(9);let cCore=[0,0,0];let cEye=[1,1,1];let cBg=[0,0,0];let cInk=[0,0,0];/* ------------------------------------------------------ setup */function init(){const ctx=canvas.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"low-power"});if(!ctx)return false;gl=ctx;const hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);const prelude="precision "+(hp&&hp.precision>0?"highp":"mediump")+" float;\n";const vs=compile(gl,gl.VERTEX_SHADER,VERT);const fs=compile(gl,gl.FRAGMENT_SHADER,prelude+FRAG);if(!vs||!fs)return false;const prog=gl.createProgram();if(!prog)return false;gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.bindAttribLocation(prog,0,"aPos");gl.linkProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return false;program=prog;gl.useProgram(prog);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);uni={};for(const n of["uCenter","uRadius","uSplit","uSplitD","uWall","uCoreC","uCoreR","uRot","uEye","uCore","uEyeCol","uBg","uInk","uFaceType","uMouth","uHappy","uSurprise","uPupil","uCoreGloss","uFrost","uGloss","uGlow","uGrain","uBoost","uLight","uDpr","uTime"])uni[n]=gl.getUniformLocation(prog,n);forceDraw=true;colorsFor=null;return true;}/** Size the drawing buffer; true when it changed. */function applySize(){if(!gl)return false;const p=propsRef.current;const q=QUALITY[p.quality]||QUALITY.medium;const device=Math.min(window.devicePixelRatio||1,DPR_CAP);// cap the pixels across the capsule so a full-bleed hero costs the same as a small one
const diam=FIT*(Math.max(1,p.scale)/100)*Math.min(cssW,cssH);const budget=diam>0?q.maxPx/diam:device;dpr=Math.max(.5,Math.min(device*q.scale,budget)*adapt);const w=Math.max(1,Math.round(cssW*dpr));const h=Math.max(1,Math.round(cssH*dpr));if(canvas.width===w&&canvas.height===h)return false;canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);return true;}/* ------------------------------------------------------ state */function step(dt,now){const p=propsRef.current;const a=p.adv;const still=reduceMotion||p.isStatic;if(!still)clock+=dt;const radius=FIT*(Math.max(1,p.scale)/100)*Math.min(cssW,cssH)*.5;const fl=still?0:p.floatAmount/10;const cx=cssW*.5+Math.sin(clock*.53)*fl*.035*radius;const cy=cssH*.5+Math.sin(clock*.8)*fl*.07*radius;if(pointer.active&&(pointer.moved||rectDirty)){const r=host.getBoundingClientRect();if(r.width>0&&r.height>0){pointer.u=(pointer.x-r.left)/r.width;pointer.v=(pointer.y-r.top)/r.height;}pointer.moved=false;rectDirty=false;}let tx=a.restX*DEG;let ty=a.restY*DEG;let lx=0;let ly=0;const mode=p.isCanvas||still?"off":p.follow;const following=mode!=="off"&&pointer.active;let ptx=0;let pty=0;if(following){// cursor measured in capsule radii; a nearer virtual plane turns the head harder
const dx=(pointer.u*cssW-cx)/radius;const dy=-(pointer.v*cssH-cy)/radius;if(p.reach>0){const D=14/p.reach;const lim=a.maxTurn*DEG;tx=clamp(Math.atan2(dx,D),-lim,lim);ty=clamp(Math.atan2(dy,Math.hypot(dx,D)),-lim,lim);}const pl=Math.hypot(dx,dy)/1.4;const ps=pl>1?1/pl:1;ptx=dx/1.4*ps;pty=dy/1.4*ps;const k=p.lean/10*20*DEG;lx=clamp(dx/2.5,-1,1)*k;ly=clamp(dy/2.5,-1,1)*k;}else if(!still){ptx=Math.sin(clock*.6)*.35*(fl>0?1:0);pty=Math.sin(clock*.45+1)*.2*(fl>0?1:0);tx+=Math.sin(clock*.37)*6*DEG*fl+Math.sin(clock*.91)*2*DEG*fl;ty+=Math.sin(clock*.29+1.3)*4*DEG*fl;}if(!still){lx+=Math.sin(clock*.53)*3*DEG*fl;ly+=Math.sin(clock*.41+.7)*2*DEG*fl;}const y0=yaw,p0=pitch,lx0=leanX,ly0=leanY;const k=1-Math.exp(-dt/Math.max(.005,a.followMs/1e3));yaw+=(tx-yaw)*k;pitch+=(ty-pitch)*k;// the glass is heavier than its occupant, so it leans on a longer ease
const kl=1-Math.exp(-dt/.35);leanX+=(lx-leanX)*kl;leanY+=(ly-leanY)*kl;// blink: shut quickly, open a little slower
const bd=Math.max(.04,a.blinkMs/1e3);if(!still&&p.blink>0){nextBlink-=dt;if(nextBlink<=0&&blinkT<0){blinkT=0;nextBlink=(11-p.blink)*(.6+Math.random()*.9);}}let o=1;if(blinkT>=0){blinkT+=dt;const u=blinkT/bd;o=u<.4?1-u/.4:Math.min(1,(u-.4)/.6);if(u>=1)blinkT=-1;}const base=p.face==="sleepy"?.72+(still?0:.08*Math.sin(clock*.9)):1;open=o*base;// reactions: hover eases the eyes into arcs, a press makes it gasp
const react=p.reactions&&!still;const hT=react&&pointer.over&&!pointer.down?1:0;const sT=react&&pointer.down?1:0;const h0=happy,s0=surprise;happy+=(hT-happy)*(1-Math.exp(-dt/.14));surprise+=(sT-surprise)*(1-Math.exp(-dt/.07));const kp=1-Math.exp(-dt/.09);const px0=pupX,py0=pupY;pupX+=(ptx-pupX)*kp;pupY+=(pty-pupY)*kp;const faceMoving=Math.abs(happy-h0)+Math.abs(surprise-s0)+Math.abs(pupX-px0)+Math.abs(pupY-py0)>1e-4;// pressing makes the core glow brighter while held
const bt=pointer.down&&!still?1.35:1;const b0=boost;boost+=(bt-boost)*(1-Math.exp(-dt/.12));const turn=Math.abs(yaw-y0)+Math.abs(pitch-p0)+Math.abs(leanX-lx0)+Math.abs(leanY-ly0);const speed=turn/Math.max(dt,.001)*radius;if(speed>12||faceMoving||blinkT>=0||Math.abs(boost-b0)>1e-4||now-pointer.lastMove<300)return"active";const rest=(Math.abs(tx-yaw)+Math.abs(ty-pitch)+Math.abs(lx-leanX)+Math.abs(ly-leanY))*radius;return fl>0||rest>.25?"idle":"still";}/* ------------------------------------------------------ frame */function draw(){if(!gl||!program)return;const p=propsRef.current;const a=p.adv;const still=reduceMotion||p.isStatic;// colours are resolved only when props change
if(colorsFor!==p){cCore=resolveLinear(host,p.coreColor);cEye=resolveLinear(host,a.eyeColor);cBg=resolveLinear(host,p.background);cInk=resolveLinear(host,a.inkColor);colorsFor=p;}const W=canvas.width;const H=canvas.height;const radius=FIT*(Math.max(1,p.scale)/100)*Math.min(W,H)*.5;const fl=still?0:p.floatAmount/10;const cx=W*.5+Math.sin(clock*.53)*fl*.035*radius;const cy=H*.5+Math.sin(clock*.8)*fl*.07*radius;// core orientation: columns are right, up, forward
const cp=Math.cos(pitch);const fx=Math.sin(yaw)*cp,fy=Math.sin(pitch),fz=Math.cos(yaw)*cp;const rx=Math.cos(yaw),rz=-Math.sin(yaw);const ux=fy*rz,uy=fz*rx-fx*rz,uz=-fy*rx;rot[0]=rx;rot[1]=0;rot[2]=rz;rot[3]=ux;rot[4]=uy;rot[5]=uz;rot[6]=fx;rot[7]=fy;rot[8]=fz;// seam plane, leaned toward the cursor
const sa=a.seamAngle*DEG;const st=a.seamTilt*DEG;let n=[Math.cos(sa)*Math.sin(st),Math.sin(sa)*Math.sin(st),Math.cos(st)];n=rotY(n,leanX);n=rotX(n,-leanY);const wall=1-clamp(a.wall/100,.01,.3);const coreR=clamp(a.coreSize/100,.1,wall-.02);const bob=still?0:Math.sin(clock*.8-.9)*fl*.045;gl.uniform2f(uni.uCenter,cx,H-cy);gl.uniform1f(uni.uRadius,radius);gl.uniform3f(uni.uSplit,n[0],n[1],n[2]);gl.uniform1f(uni.uSplitD,a.seamOffset/100);gl.uniform1f(uni.uWall,wall);gl.uniform3f(uni.uCoreC,0,bob,0);gl.uniform1f(uni.uCoreR,coreR);gl.uniformMatrix3fv(uni.uRot,false,rot);gl.uniform3f(uni.uEye,a.eyeSpacing/2*DEG,a.eyeSize*DEG,open);gl.uniform3f(uni.uCore,cCore[0],cCore[1],cCore[2]);gl.uniform3f(uni.uEyeCol,cEye[0],cEye[1],cEye[2]);gl.uniform3f(uni.uBg,cBg[0],cBg[1],cBg[2]);gl.uniform3f(uni.uInk,cInk[0],cInk[1],cInk[2]);gl.uniform1f(uni.uFaceType,FACE_ID[p.face]||0);gl.uniform1f(uni.uMouth,MOUTH_ID[p.mouth]||0);gl.uniform1f(uni.uHappy,happy);gl.uniform1f(uni.uSurprise,surprise);gl.uniform2f(uni.uPupil,pupX,pupY);gl.uniform1f(uni.uCoreGloss,a.coreGloss/100);gl.uniform1f(uni.uFrost,clamp(p.frost/5,0,2));gl.uniform1f(uni.uGloss,a.gloss/100);gl.uniform1f(uni.uGlow,a.glow/100);gl.uniform1f(uni.uGrain,a.grain/100);gl.uniform1f(uni.uBoost,boost);gl.uniform2f(uni.uLight,Math.cos(a.lightAngle*DEG),Math.sin(a.lightAngle*DEG));gl.uniform1f(uni.uDpr,Math.max(dpr,1));gl.uniform1f(uni.uTime,still?0:clock%100);gl.drawArrays(gl.TRIANGLES,0,3);}/* Lower the resolution while frames run long; win it back once they run fast. */function adaptQuality(ms){if(ms>26){slow+=ms;fast=0;}else if(ms<19){fast+=ms;slow=0;}if(slow>700&&adapt>.6){adapt=Math.max(.6,adapt*.85);slow=0;}else if(fast>4e3&&adapt<1){adapt=Math.min(1,adapt/.85);fast=0;}}function loop(now){if(disposed)return;raf=requestAnimationFrame(loop);if(!onScreen||!pageVisible){lastNow=0;return;}const ms=lastNow?now-lastNow:0;lastNow=now;if(ms>0&&drewLast)adaptQuality(ms);drewLast=false;const mode=step(Math.min(ms/1e3,.1),now);const p=propsRef.current;const resized=applySize();const changed=forceDraw||resized||p!==drawnFor;// 60 fps while it moves, 30 for slow idle drift, nothing once settled
const interval=changed||mode==="active"?1e3/60:mode==="idle"?1e3/30:Infinity;if(now-lastDraw<interval-8)return;lastDraw=now;drawnFor=p;forceDraw=false;draw();drewLast=true;}if(!init()){setFailed(true);return;}/* --------------------------------------------------- pointer */const record=e=>{pointer.x=e.clientX;pointer.y=e.clientY;pointer.moved=true;pointer.active=true;pointer.lastMove=performance.now();};const onHostMove=e=>{pointer.over=true;if(propsRef.current.follow==="frame")record(e);};const onHostLeave=()=>{pointer.over=false;if(propsRef.current.follow==="frame"){pointer.active=false;pointer.lastMove=performance.now();}pointer.down=false;};const onWinMove=e=>{if(propsRef.current.follow==="page")record(e);};const onWinOut=e=>{if(!e.relatedTarget&&propsRef.current.follow==="page"){pointer.active=false;pointer.lastMove=performance.now();}};const onDown=e=>{record(e);pointer.down=true;};const onUp=e=>{pointer.down=false;pointer.lastMove=performance.now();if(e.pointerType==="touch")pointer.active=false;};const onScroll=()=>{rectDirty=true;};const passive={passive:true};host.addEventListener("pointermove",onHostMove,passive);host.addEventListener("pointerleave",onHostLeave,passive);host.addEventListener("pointerdown",onDown,passive);window.addEventListener("pointermove",onWinMove,passive);window.addEventListener("pointerout",onWinOut,passive);window.addEventListener("pointerup",onUp,passive);window.addEventListener("pointercancel",onUp,passive);window.addEventListener("scroll",onScroll,{passive:true,capture:true});/* --------------------------------------------------- lifecycle */const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(entries=>{const r=entries[entries.length-1].contentRect;cssW=Math.max(1,r.width);cssH=Math.max(1,r.height);rectDirty=true;forceDraw=true;}):null;if(ro)ro.observe(host);const io=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(en=>{onScreen=en.some(e=>e.isIntersecting);forceDraw=true;},{rootMargin:"128px"}):null;if(io)io.observe(host);const onVisibility=()=>{pageVisible=document.visibilityState!=="hidden";forceDraw=true;};document.addEventListener("visibilitychange",onVisibility);const mq=window.matchMedia("(prefers-reduced-motion: reduce)");reduceMotion=mq.matches;const onMQ=e=>{reduceMotion=e.matches;forceDraw=true;};mq.addEventListener("change",onMQ);const onLost=e=>{e.preventDefault();cancelAnimationFrame(raf);};const onRestored=()=>{if(disposed)return;lastNow=0;if(init()){canvas.width=1// force applySize to reallocate
;raf=requestAnimationFrame(loop);}else setFailed(true);};canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);raf=requestAnimationFrame(loop);return()=>{disposed=true;cancelAnimationFrame(raf);host.removeEventListener("pointermove",onHostMove);host.removeEventListener("pointerleave",onHostLeave);host.removeEventListener("pointerdown",onDown);window.removeEventListener("pointermove",onWinMove);window.removeEventListener("pointerout",onWinOut);window.removeEventListener("pointerup",onUp);window.removeEventListener("pointercancel",onUp);window.removeEventListener("scroll",onScroll,{capture:true});if(ro)ro.disconnect();if(io)io.disconnect();document.removeEventListener("visibilitychange",onVisibility);mq.removeEventListener("change",onMQ);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);if(gl){if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);}};},[]);// Static stand-in for the rare no-WebGL case.
const fallback=failed?{width:FIT*scale+"%",aspectRatio:"1",maxHeight:FIT*scale+"%",margin:"auto",borderRadius:"50%",boxShadow:"inset 0 0 0 3px rgba(255,255,255,0.8), 0 0 12px rgba(255,255,255,0.2)",background:"radial-gradient(circle at 50% 50%, "+coreColor+" 0 52%, transparent 54%), linear-gradient(35deg, #e8ecf6 0 38%, rgba(255,255,255,0.06) 52%)"}:{display:"none"};return /*#__PURE__*/_jsxs("div",{ref:hostRef,role:"img","aria-label":ariaLabel,style:{position:"relative",width:"100%",height:"100%",overflow:"hidden",display:"flex",background,touchAction:"pan-y",...style},children:[/*#__PURE__*/_jsx("canvas",{ref:canvasRef,"aria-hidden":"true",style:{position:"absolute",inset:0,width:"100%",height:"100%",display:failed?"none":"block"}}),/*#__PURE__*/_jsx("div",{style:fallback,"aria-hidden":"true"})]});}GlassCapsule.displayName="Glass Capsule";/* --------------------------------------------------- property controls */const num=(key,title,min,max,step,unit,description)=>({type:ControlType.Number,title,min,max,step,unit,description,defaultValue:ADV[key]});addPropertyControls(GlassCapsule,{background:{type:ControlType.Color,title:"Background",defaultValue:DEFAULTS.background},coreColor:{type:ControlType.Color,title:"Character",defaultValue:DEFAULTS.coreColor},face:{type:ControlType.Enum,title:"Face",defaultValue:DEFAULTS.face,options:["dots","happy","sleepy","wink","big","robot","cyclops","none"],optionTitles:["Dots","Happy","Sleepy","Wink","Big eyes","Robot","Cyclops","None"],description:"Eye style. Big eyes and Cyclops have pupils that follow the cursor."},mouth:{type:ControlType.Enum,title:"Mouth",defaultValue:DEFAULTS.mouth,options:["none","smile","o","flat"],optionTitles:["None","Smile","O","Flat"],displaySegmentedControl:true,hidden:props=>props.face==="none"},reactions:{type:ControlType.Boolean,title:"Reactions",defaultValue:DEFAULTS.reactions,enabledTitle:"On",disabledTitle:"Off",description:"Hover turns the eyes into happy arcs; pressing makes it gasp.",hidden:props=>props.face==="none"},scale:{type:ControlType.Number,title:"Scale",unit:"%",defaultValue:DEFAULTS.scale,min:15,max:135,step:1,description:"Size of the capsule. 100 fills 76% of the frame's shorter side."},frost:{type:ControlType.Number,title:"Frost",defaultValue:DEFAULTS.frost,min:0,max:10,step:.1,description:"How milky the lower half is. 0 is clear glass all round."},follow:{type:ControlType.Enum,title:"Follow",defaultValue:DEFAULTS.follow,options:["page","frame","off"],optionTitles:["Page","Frame","Off"],displaySegmentedControl:true,description:"Track the cursor anywhere on the page, only over this frame, or never. Pressing makes the core glow."},reach:{type:ControlType.Number,title:"Reach",defaultValue:DEFAULTS.reach,min:0,max:10,step:.1,hidden:props=>props.follow==="off"},lean:{type:ControlType.Number,title:"Lean",defaultValue:DEFAULTS.lean,min:0,max:10,step:.1,description:"How far the capsule tips toward the cursor.",hidden:props=>props.follow==="off"},blink:{type:ControlType.Number,title:"Blink",defaultValue:DEFAULTS.blink,min:0,max:10,step:.1,description:"How often it blinks. 0 never.",hidden:props=>props.face==="none"},floatAmount:{type:ControlType.Number,title:"Float",defaultValue:DEFAULTS.floatAmount,min:0,max:15,step:.1,description:"Slow bob and sway. 0 holds it still."},quality:{type:ControlType.Enum,title:"Quality",defaultValue:DEFAULTS.quality,options:["low","medium","high"],optionTitles:["Low","Medium","High"],displaySegmentedControl:true,description:"Render resolution. Lower is lighter on phones and older GPUs."},ariaLabel:{type:ControlType.String,title:"Alt Text",defaultValue:DEFAULTS.ariaLabel},advanced:{type:ControlType.Object,title:"Advanced",controls:{restX:num("restX","Rest Gaze X",-45,45,1,"\xb0","Where it looks with no cursor. Positive is right."),restY:num("restY","Rest Gaze Y",-45,45,1,"\xb0","Positive is up."),maxTurn:num("maxTurn","Max Turn",5,70,1,"\xb0","Limit on how far it turns toward the cursor."),seamAngle:num("seamAngle","Seam Angle",-180,180,1,"\xb0","Which way the clear half faces. 90 is straight up."),seamTilt:num("seamTilt","Seam Tilt",0,90,1,"\xb0","0 shows the seam as a full circle; 90 edge on."),seamOffset:num("seamOffset","Seam Offset",-50,50,1,"%","Negative grows the clear half."),wall:num("wall","Glass Wall",1,25,.5,"%","Wall thickness, % of the radius."),coreSize:num("coreSize","Core Size",20,85,.5,"%","Radius of the character, % of the capsule's."),eyeSpacing:num("eyeSpacing","Eye Spacing",10,90,.5,"\xb0"),eyeSize:num("eyeSize","Eye Size",3,25,.5,"\xb0"),eyeColor:{type:ControlType.Color,title:"Eye Color",defaultValue:ADV.eyeColor},inkColor:{type:ControlType.Color,title:"Pupil / Mouth",defaultValue:ADV.inkColor},coreGloss:num("coreGloss","Character Gloss",0,200,1,"%","Reflections on the character itself. Lower is matte."),lightAngle:num("lightAngle","Light Angle",-180,180,1,"\xb0","Rolls the studio lights round the view axis."),gloss:num("gloss","Gloss",0,200,1,"%","Strength of every reflection."),glow:num("glow","Glow",0,300,1,"%","Bloom round the silhouette."),grain:num("grain","Grain",0,300,1,"%","Film grain over the frame."),followMs:num("followMs","Follow Ease",10,600,1,"ms","How quickly the character turns."),blinkMs:num("blinkMs","Blink Time",60,600,5,"ms")}}});
export const __FramerMetadata__ = {"exports":{"GlassCapsuleProps":{"type":"tsType","annotations":{"framerContractVersion":"1"}},"default":{"type":"reactComponent","name":"GlassCapsule","slots":[],"annotations":{"framerContractVersion":"1","framerSupportedLayoutHeight":"any","framerIntrinsicWidth":"800","framerDisableUnlink":"","framerSupportedLayoutWidth":"any","framerIntrinsicHeight":"800"}},"__FramerMetadata__":{"type":"variable"}}}
//# sourceMappingURL=./Test.map