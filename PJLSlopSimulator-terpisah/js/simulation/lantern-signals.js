import { z } from '../engine/core.js';
export class LanternSignals {
    constructor(interactions, camera, player, sound) {
        Object.assign(this, { interactions, camera, player, sound });
        this.departures = new WeakMap();
    }
    updateTrain(train) {
        this.readSignal(train);
        this.updateDeparture(train);
    }
    readSignal(train) {
        const lamp = this.interactions;
        if (!lamp.isLantern || !lamp.lampOn || train.lewat)
            return;
        const origin = this.camera.getWorldPosition(new z());
        const toTrain = new z(train.x, 1.5, train.z).sub(origin);
        const distance = toTrain.length();
        if (distance > 500 || distance < .01)
            return;
        if (this.camera.getWorldDirection(new z()).dot(toTrain.normalize()) < .9)
            return;
        const aspect = lamp.signalColor === 0xff2020 ? 'red' : lamp.signalColor === 0xffcc00 ? 'yellow' : 'green';
        if (train.lanternAspect !== aspect)
            lamp.notify('Lokomotif menerima semboyan ' + { red: 'merah: rem bertahap', yellow: 'kuning: perlambat', green: 'hijau: lanjut' }[aspect]);
        train.lanternAspect = aspect;
        if (aspect === 'red' && !train.lanternHold) {
            train.lanternHold = true;
            train.lanternStopD = -train.arah * this.player.p.x + 10;
            const remaining = Math.max(1, train.d - train.lanternStopD);
            train.lanternDeceleration = Math.max(.05, train.v * train.v / (2 * remaining));
        }
        if (aspect === 'green') {
            train.lanternHold = false;
            train.lanternStopD = undefined;
            train.lanternDeceleration = undefined;
        }
    }
    updateDeparture(train) {
        let state = this.departures.get(train);
        if (!state) {
            state = { phase: train.v > .1 ? 'moving' : 'initial' };
            this.departures.set(train, state);
        }
        if (train.v > .1)
            state.phase = 'moving';
        if (state.phase === 'moving' && train.v < .05)
            state.phase = 'stopped';
        const canMove = !train.tahan && !train.rem && !train.lanternHold &&
            !(train.sasar !== undefined && train.d - train.sasar < .1) &&
            (train.vm ?? train.J.v) > 0;
        if (state.phase === 'initial' && !canMove)
            state.phase = 'stopped';
        if (state.phase === 'announcing' && !canMove) {
            state.phase = 'stopped';
            train.departureWait = 0;
        }
        if (state.phase === 'stopped' && canMove) {
            state.phase = 'announcing';
            train.departureWait = 1.2;
            this.sound?.klakson(train, 1.2);
        }
    }
}
