import { z } from '../engine/core.js';
export class LanternSignals {
    constructor(interactions, camera, player) {
        Object.assign(this, { interactions, camera, player });
    }
    updateTrain(train) {
        const lamp = this.interactions;
        if (!lamp.isLantern || !lamp.lampOn || train.lewat)
            return;
        const origin = this.camera.getWorldPosition(new z());
        const toTrain = new z(train.x, 1.5, train.z).sub(origin);
        const distance = toTrain.length();
        if (distance > 20 || distance < .01)
            return;
        if (this.camera.getWorldDirection(new z()).dot(toTrain.normalize()) < .9)
            return;
        const aspect = lamp.signalColor === 0xff2020 ? 'red' : lamp.signalColor === 0xffcc00 ? 'yellow' : 'green';
        if (train.lanternAspect !== aspect) {
            lamp.notify('Lokomotif menerima semboyan ' + { red: 'merah: berhenti', yellow: 'kuning: perlambat', green: 'hijau: lanjut' }[aspect]);
        }
        train.lanternAspect = aspect;
        if (aspect === 'red')
            train.lanternStopD ??= -train.arah * this.player.p.x + 4;
        else
            train.lanternStopD = undefined;
    }
}
