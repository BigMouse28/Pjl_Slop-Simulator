import { am, rm } from '../engine/scene.js';
import { xP, SP } from './crossing.js';
export class PosLighting {
    constructor(scene, switches) {
        this.switches = switches;
        this.lights = [
            [new am(0xffefdb, 0, 6, 1.5), [xP.x, SP + 2.05, xP.z]],
            [new rm(0xfff1d6, 0, 14, .8, .5, 1.5), [xP.x, SP + 2.5, xP.z + 2.8]],
            [new rm(0xe4edff, 0, 18, .85, .5, 1.5), [xP.x - 2, SP + 3, xP.z + 5]],
        ];
        for (const [light, position] of this.lights) {
            light.position.set(...position);
            scene.add(light);
            if (light.isSpotLight) {
                light.target.position.set(position[0], SP, position[2] + 5);
                scene.add(light.target);
            }
        }
    }
    update(night) {
        this.lights.forEach(([light], index) => {
            light.intensity = this.switches.nyala[index === 0 ? 0 : 1] ? (index === 0 ? 14 : 50) : 0;
        });
    }
}
