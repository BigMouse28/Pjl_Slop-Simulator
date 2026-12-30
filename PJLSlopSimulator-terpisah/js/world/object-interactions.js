import { G, z, yr, ao, q } from '../engine/core.js';
import { y2 } from './props.js';
import { rm, rl, tf } from '../engine/scene.js';
// Barang bergerak memakai transform dunia agar tetap utuh ketika diangkat.
export class ObjectInteractions {
    constructor({ scene, camera, player, world, notify }) {
        Object.assign(this, { scene, camera, player, world, notify });
        this.items = [];
        this.lampOn = false;
        this.signalColor = 0xff2020;
        this.light = new rm(this.signalColor, 0, 35, .5, .45, 1);
        this.light.position.set(.28, -.22, -.9);
        this.light.target.position.set(.28, -.22, -15);
        camera.add(this.light, this.light.target);
        const beamGeometry = new rl(.015, .7, 4, 24, 1, true);
        beamGeometry.rotateX(Math.PI / 2);
        this.beam = new q(beamGeometry, new tf({
            color: this.signalColor, emissive: this.signalColor, emissiveIntensity: 1,
            transparent: true, opacity: .09, depthWrite: false, side: 2,
        }));
        this.beam.position.set(.28, -.22, -2.9);
        this.beam.visible = false;
        camera.add(this.beam);
        this.held = null;
        this.seat = null;
        this.hands = new G();
        const hand = new y2();
        hand.a.position.set(.22, -.32, -.55);
        hand.a.rotation.set(0, 0, -.4);
        this.hands.add(hand.a);
        this.hands.traverse(object => { object.layers.set(1); object.castShadow = false; });
        camera.add(this.hands);
        this.hands.visible = false;
        scene.updateMatrixWorld(true);
        // Model rak dan perabot mempunyai nama yang mengikuti nama aset.
        scene.traverse(object => {
            if (!object.name || /sb_lengan|sb_tangan/.test(object.name))
                return;
            if (object.userData.interactable || /kursi|bangku|lentera|payung|sapu|sepatu|topi|gelas|cangkir|pena|pensil|kacamata|apar|termos|kotak|ember|keset|radio|senter|bendera|meja|buku|ht|telepon/i.test(object.name)) {
                if (!this.items.some(item => item.object === object.parent)) {
                    this.items.push({ object, name: object.name.replaceAll('_', ' '), chair: /kursi|bangku/.test(object.name) });
                }
            }
        });
        for (const [object, name] of [[world.lenteraRak, 'Lentera sinyal'], [world.benderaRak, 'Bendera']]) {
            if (object && !this.items.some(item => item.object === object))
                this.items.push({ object, name });
        }
    }
    target() {
        this.camera.updateMatrixWorld();
        const origin = this.camera.getWorldPosition(new z());
        const direction = this.camera.getWorldDirection(new z());
        const ray = new ao(origin, direction);
        let best = null;
        let fallback = null;
        let fallbackDistance = 3.2;
        let distance = 3.2;
        this.scene.updateMatrixWorld(true);
        for (const item of this.items) {
            if (item === this.held || !item.object.visible)
                continue;
            const bounds = new yr().setFromObject(item.object);
            if (bounds.isEmpty())
                continue;
            bounds.expandByScalar(.025);
            const hit = ray.intersectBox(bounds, new z());
            if (!hit || hit.distanceTo(origin) >= distance)
                continue;
            if (hit.distanceTo(origin) < fallbackDistance) {
                fallback = item;
                fallbackDistance = hit.distanceTo(origin);
            }
            const intersections = [];
            item.object.traverse(object => {
                if (object.isMesh && object.visible) {
                    object.raycast({ ray, near: 0, far: distance }, intersections);
                }
            });
            for (const intersection of intersections) {
                if (intersection.distance < distance) {
                    best = item;
                    distance = intersection.distance;
                }
            }
        }
        return best || fallback;
    }
    pickup() {
        if (this.held)
            return this.drop();
        const item = this.target();
        if (!item)
            return this.notify('Dekati dan arahkan bidikan ke barang.');
        if (this.seat?.object === item.object) {
            this.player.p.copy(this.standingPosition);
            this.seat = null;
        }
        item.home ??= {
            parent: item.object.parent, position: item.object.position.clone(),
            quaternion: item.object.quaternion.clone(), scale: item.object.scale.clone(),
        };
        this.placementAngle = 0;
        this.held = item;
        item.parent = item.object.parent;
        item.position = item.object.position.clone();
        item.quaternion = item.object.quaternion.clone();
        item.scale = item.object.scale.clone();
        this.camera.attach(item.object);
        item.object.rotation.set(0, 0, 0);
        this.camera.updateMatrixWorld(true);
        const bounds = new yr().setFromObject(item.object);
        const center = this.camera.worldToLocal(bounds.getCenter(new z()));
        item.object.position.add(new z(.28, -.35, -1.1).sub(center));
        this.hands.visible = true;
        this.notify('X: letakkan barang • C: duduk / berdiri • 1/2/3: warna lentera');
    }
    rotateHeld(angle) {
        if (!this.held)
            return;
        this.placementAngle += angle;
        this.held.object.rotateY(angle);
        this.notify('Arah peletakan ' + Math.round(this.placementAngle * 180 / Math.PI) + '° • X letakkan • Shift+X kembalikan');
    }
    drop(reset = false, home = false) {
        const item = this.held;
        if (!item)
            return;
        const heldPosition = item.object.position.clone();
        const heldQuaternion = item.object.quaternion.clone();
        const heldScale = item.object.scale.clone();
        item.parent.attach(item.object);
        // Arah kamera saat membawa barang tidak ikut menjadi kemiringan barang.
        item.object.quaternion.copy(item.quaternion);
        item.object.scale.copy(item.scale);
        item.object.rotateY(this.placementAngle || 0);
        if (reset || home) {
            const pose = home ? item.home : item;
            if (home && item.object.parent !== pose.parent)
                pose.parent.attach(item.object);
            item.object.position.copy(pose.position);
            item.object.quaternion.copy(pose.quaternion);
            item.object.scale.copy(pose.scale);
        }
        else {
            const forward = this.player.lihat.clone();
            forward.y = 0;
            forward.normalize();
            const point = this.player.p.clone().addScaledVector(forward, 1.2);
            const ray = new ao(new z(point.x, this.player.p.y + 1.1, point.z), new z(0, -1, 0));
            const hits = [];
            this.scene.updateMatrixWorld(true);
            this.scene.traverse(object => {
                if (!object.isMesh || !object.visible)
                    return;
                let parent = object;
                while (parent) {
                    if (parent === item.object || parent === this.camera)
                        return;
                    parent = parent.parent;
                }
                object.raycast({ ray, near: 0, far: 3 }, hits);
            });
            hits.sort((a, b) => a.distance - b.distance);
            point.y = hits[0]?.point.y ?? this.player.p.y;
            const bounds = new yr().setFromObject(item.object);
            const delta = point.clone().sub(bounds.getCenter(new z()));
            delta.y = point.y - bounds.min.y + .005;
            const position = item.object.getWorldPosition(new z()).add(delta);
            item.object.position.copy(item.parent.worldToLocal(position));
            this.scene.updateMatrixWorld(true);
            const placed = new yr().setFromObject(item.object).expandByScalar(-.015);
            const blocked = this.items.some(other => {
                if (other === item || other.object === item.object.parent)
                    return false;
                let ancestor = other.object.parent;
                while (ancestor) {
                    if (ancestor === item.object)
                        return false;
                    ancestor = ancestor.parent;
                }
                return placed.intersectsBox(new yr().setFromObject(other.object));
            }) || this.world.tabrak.some(([x0, x1, z0, z1]) => placed.min.x < x1 && placed.max.x > x0 && placed.min.z < z1 && placed.max.z > z0);
            if (blocked) {
                this.camera.attach(item.object);
                item.object.position.copy(heldPosition);
                item.object.quaternion.copy(heldQuaternion);
                item.object.scale.copy(heldScale);
                this.notify('Tempat terhalang. Geser bidikan atau tekan Shift+X untuk mengembalikan ke tempat semula.');
                return;
            }
        }
        this.lampOn = false;
        this.updateLamp();
        this.held = null;
        this.hands.visible = false;
        this.light.intensity = 0;
        this.beam.visible = false;
    }
    sit() {
        if (this.seat) {
            this.player.p.copy(this.standingPosition);
            this.seat = null;
            return;
        }
        const item = this.target();
        if (!item?.chair)
            return this.notify('Arahkan bidikan ke kursi, lalu tekan C.');
        this.standingPosition = this.player.p.clone();
        this.seat = item;
    }
    get isLantern() {
        return !!this.held && (this.held.object === this.world.lenteraRak || /lentera/.test(this.held.name));
    }
    toggleLamp() {
        if (!this.isLantern)
            return;
        this.lampOn = !this.lampOn;
        this.updateLamp();
        this.notify(this.lampOn ? 'Lampu semboyan menyala. Q untuk mematikan.' : 'Lampu semboyan padam.');
    }
    setSignalColor(color) {
        this.signalColor = color;
        this.updateLamp();
    }
    updateLamp() {
        const enabled = this.isLantern && this.lampOn;
        this.light.color.setHex(this.signalColor);
        this.light.intensity = enabled ? 35 : 0;
        this.beam.visible = enabled;
        this.beam.material.color.setHex(this.signalColor);
        this.beam.material.emissive.setHex(this.signalColor);
        if (!this.isLantern)
            return;
        this.held.object.traverse(object => {
            if (!object.isMesh || !object.material.emissive)
                return;
            if (!/led|lensa|kaca|merah|lampu/.test(object.material.name))
                return;
            if (!object.userData.signalMaterial) {
                object.material = object.material.clone();
                object.userData.signalMaterial = true;
            }
            object.material.emissive.setHex(this.signalColor);
            object.material.emissiveIntensity = enabled ? 3 : 0;
        });
    }
    update() {
        if (!this.seat)
            return;
        const bounds = new yr().setFromObject(this.seat.object);
        const point = bounds.getCenter(new z());
        this.player.p.x = point.x;
        this.player.p.z = point.z;
        this.camera.position.set(point.x, bounds.min.y + 1.15, point.z);
    }
    reset() { this.drop(true); if (this.seat)
        this.player.p.copy(this.standingPosition); this.seat = null; }
}
