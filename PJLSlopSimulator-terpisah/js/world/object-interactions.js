import { G, z, yr } from '../engine/core.js';
import { y2 } from './props.js';

// Barang bergerak memakai transform dunia agar tetap utuh ketika diangkat.
export class ObjectInteractions {
    constructor({ scene, camera, player, world, notify }) {
        Object.assign(this, { scene, camera, player, world, notify });
        this.items = [];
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
            if (!object.name || /sb_lengan|sb_tangan/.test(object.name)) return;
            if (/kursi|bangku|lentera|payung|sapu|sepatu|topi|gelas|cangkir|pena|pensil|kacamata|apar|termos|kotak|ember|keset|radio|senter|bendera|meja|buku|ht|telepon/i.test(object.name)) {
                if (!this.items.some(item => item.object === object.parent)) {
                    this.items.push({ object, name: object.name.replaceAll('_', ' '), chair: /kursi|bangku/.test(object.name) });
                }
            }
        });
        for (const [object, name] of [[world.lenteraRak, 'Lentera sinyal'], [world.benderaRak, 'Bendera']]) {
            if (object && !this.items.some(item => item.object === object)) this.items.push({object, name});
        }
    }
    target() {
        this.camera.updateMatrixWorld();
        const origin = this.camera.getWorldPosition(new z());
        const direction = this.camera.getWorldDirection(new z());
        let best = null;
        let distance = 2.4;
        for (const item of this.items) {
            if (item === this.held || !item.object.visible) continue;
            const bounds = new yr().setFromObject(item.object);
            if (bounds.isEmpty()) continue;
            const center = bounds.getCenter(new z());
            const offset = center.sub(origin);
            const along = offset.dot(direction);
            const radius = Math.min(.65, bounds.getSize(new z()).length() / 2);
            if (along > 0 && along < distance && offset.clone().addScaledVector(direction, -along).length() < radius + .12) {
                best = item;
                distance = along;
            }
        }
        return best;
    }
    pickup() {
        if (this.held) return this.drop();
        const item = this.target();
        if (!item) return this.notify('Dekati dan arahkan bidikan ke barang.');
        if (this.seat?.object === item.object) this.seat = null;
        this.held = item;
        item.parent = item.object.parent;
        item.position = item.object.position.clone();
        item.quaternion = item.object.quaternion.clone();
        item.scale = item.object.scale.clone();
        this.camera.attach(item.object);
        item.object.position.set(.28, -.35, -.85);
        item.object.rotation.set(0, 0, 0);
        this.hands.visible = true;
        this.notify('X: letakkan barang • C: duduk / berdiri • 1/2/3: warna lentera');
    }
    drop(reset = false) {
        const item = this.held;
        if (!item) return;
        item.parent.attach(item.object);
        if (!reset) {
            const point = this.player.p.clone().addScaledVector(this.player.lihat, .9);
            point.y = this.player.p.y;
            const bounds = new yr().setFromObject(item.object);
            const delta = point.sub(bounds.getCenter(new z()));
            delta.y = this.player.p.y - bounds.min.y;
            const position = item.object.getWorldPosition(new z()).add(delta);
            item.object.position.copy(item.parent.worldToLocal(position));
        }
        if (reset) {
            item.object.position.copy(item.position);
            item.object.quaternion.copy(item.quaternion);
            item.object.scale.copy(item.scale);
        }
        this.held = null;
        this.hands.visible = false;
    }
    sit() {
        if (this.seat) { this.player.p.copy(this.standingPosition); this.seat = null; return; }
        const item = this.target();
        if (!item?.chair) return this.notify('Arahkan bidikan ke kursi, lalu tekan C.');
        this.standingPosition = this.player.p.clone();
        this.seat = item;
    }
    update() {
        if (!this.seat) return;
        const bounds = new yr().setFromObject(this.seat.object);
        const point = bounds.getCenter(new z());
        this.player.p.x = point.x;
        this.player.p.z = point.z;
        this.camera.position.set(point.x, bounds.min.y + 1.15, point.z);
    }
    reset() { this.drop(true); if(this.seat) this.player.p.copy(this.standingPosition); this.seat = null; }
}
