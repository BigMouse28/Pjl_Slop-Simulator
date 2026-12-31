import { G, z } from '../engine/core.js';
import { y2 } from './props.js';
export class PlayerActions {
    constructor({ camera, player, interactions, traffic, sound, notify }) {
        Object.assign(this, { camera, player, interactions, traffic, sound, notify });
        this.lastW = -Infinity;
        this.sprinting = false;
        this.jumpOffset = 0;
        this.jumpVelocity = 0;
        this.punchMode = false;
        this.charging = false;
        this.charge = 0;
        this.swing = 0;
        this.cooldown = 0;
        this.drink = null;
        this.hand = new G();
        this.arm = new y2();
        this.hand.add(this.arm.a);
        this.hand.traverse(object => { object.layers.set(1); object.castShadow = false; });
        camera.add(this.hand);
        this.hand.visible = false;
    }
    keyDown(event, time = performance.now()) {
        if (event.code === 'KeyW') {
            this.sprinting = time - this.lastW < 280;
            this.lastW = time;
        }
        if (event.code === 'Space') {
            event.preventDefault();
            if (!this.interactions.seat && this.jumpOffset === 0)
                this.jumpVelocity = 4.2;
        }
        if (event.code === 'KeyH')
            this.startDrink();
    }
    keyUp(event) {
        if (event.code === 'KeyW')
            this.sprinting = false;
    }
    setPunch(enabled) {
        if (this.drink)
            return;
        this.punchMode = enabled;
        this.charging = false;
        this.charge = 0;
        this.swing = 0;
        this.hand.visible = enabled;
    }
    pressPunch(down) {
        if (!this.punchMode || this.cooldown > 0)
            return;
        if (down) {
            this.charging = true;
            this.charge = 0;
            return;
        }
        if (!this.charging)
            return;
        this.charging = false;
        this.power = this.charge;
        this.swing = .32;
        this.cooldown = .55;
        this.hitDone = false;
    }
    hit() {
        const origin = this.camera.getWorldPosition(new z());
        const direction = this.camera.getWorldDirection(new z());
        const npc = this.traffic.siapa(origin, direction);
        if (!npc || !this.traffic.ada(npc))
            return;
        const position = this.traffic.dada(npc, new z());
        if (origin.distanceTo(position) > 1.6 + this.power * .6)
            return;
        this.traffic.kena(npc);
        this.sound.tepak(position.x, position.y, position.z, 1, 3 + this.power * 2);
    }
    startDrink() {
        const item = this.interactions.held;
        if (this.drink || this.interactions.placement.active)
            return;
        if (!item || !/kopi|cangkir|gelas/.test(item.name)) {
            this.notify('Ambil cangkir atau gelas dengan X, lalu tekan H untuk minum.');
            return;
        }
        this.setPunch(false);
        this.drink = { item, time: 0, position: item.object.position.clone(), quaternion: item.object.quaternion.clone() };
        this.notify('Minum…');
    }
    updateMotion(dt, active) {
        if (!active) {
            this.sprinting = false;
            this.charging = false;
            this.charge = 0;
            this.lastW = -Infinity;
            return;
        }
        if (this.interactions.seat) {
            this.jumpOffset = 0;
            this.jumpVelocity = 0;
            return;
        }
        if (this.jumpVelocity || this.jumpOffset) {
            this.jumpVelocity -= 9.81 * dt;
            this.jumpOffset = Math.max(0, this.jumpOffset + this.jumpVelocity * dt);
            if (!this.jumpOffset)
                this.jumpVelocity = 0;
        }
    }
    updateTools(dt, active) {
        this.hand.visible = active && this.punchMode;
        if (!active)
            return;
        this.cooldown = Math.max(0, this.cooldown - dt);
        if (this.charging)
            this.charge = Math.min(1, this.charge + dt * 1.5);
        this.swing = Math.max(0, this.swing - dt);
        if (this.swing > 0 && !this.hitDone && this.swing < .23) {
            this.hitDone = true;
            this.hit();
        }
        const reach = this.swing > 0 ? Math.sin((1 - this.swing / .32) * Math.PI) : 0;
        this.hand.position.set(.25, -.34 - this.charge * .04, -.55 + this.charge * .12 - reach * .5);
        this.hand.rotation.set(-.15, .15, -.3);
        if (this.drink) {
            const drink = this.drink;
            if (this.interactions.held !== drink.item) {
                this.drink = null;
                return;
            }
            drink.time += dt;
            const amount = Math.sin(Math.min(1, drink.time / 1.5) * Math.PI);
            drink.item.object.position.copy(drink.position).add(new z(-.15, .28, .28).multiplyScalar(amount));
            drink.item.object.quaternion.copy(drink.quaternion);
            drink.item.object.rotateX(-amount * .9);
            if (drink.time >= 1.5) {
                drink.item.object.position.copy(drink.position);
                drink.item.object.quaternion.copy(drink.quaternion);
                this.drink = null;
                this.sound.klik(.6);
                this.notify('Selesai minum.');
            }
        }
    }
    reset() {
        if (this.drink) {
            this.drink.item.object.position.copy(this.drink.position);
            this.drink.item.object.quaternion.copy(this.drink.quaternion);
        }
        this.drink = null;
        this.setPunch(false);
        this.sprinting = false;
        this.lastW = -Infinity;
        this.jumpOffset = this.jumpVelocity = 0;
    }
}
