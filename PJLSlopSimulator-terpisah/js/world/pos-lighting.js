import { am } from '../engine/scene.js';
import { xP, SP } from './crossing.js';
export class PosLighting {
    constructor(scene) {
        this.lights = [
            [new am(0xffefdb, 0, 6, 1.5), [xP.x, SP + 2.05, xP.z]],
            [new am(0xfff1d6, 0, 14, 1.5), [xP.x, SP + 2.5, xP.z + 2.8]],
            [new am(0xe4edff, 0, 18, 1.5), [xP.x - 2, SP + 3, xP.z + 5]],
        ];
        for (const [light, position] of this.lights) {
            light.position.set(...position);
            scene.add(light);
        }
    }
    update(night) {
        this.lights.forEach(([light], index) => {
            light.intensity = (index === 0 ? 14 : 30) * (.25 + Math.max(0, night) * .75);
        });
    }
}
