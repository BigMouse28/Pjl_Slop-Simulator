import { ao, B, oo, tt, W, yr, z } from '../engine/core.js';
const GRID = .05;
const UP = new z(0, 1, 0);
const snap = value => Math.round(value / GRID) * GRID;
function inset(bounds) {
    const size = bounds.getSize(new z());
    const margin = new z(Math.min(.003, size.x * .1), Math.min(.003, size.y * .1), Math.min(.003, size.z * .1));
    bounds.min.add(margin);
    bounds.max.sub(margin);
    return bounds;
}
function belongsTo(object, ancestor) {
    for (let node = object; node; node = node.parent) {
        if (node === ancestor)
            return true;
    }
    return false;
}
function visibleInScene(object, scene) {
    for (let node = object; node; node = node.parent) {
        if (!node.visible)
            return false;
        if (node === scene)
            return true;
    }
    return false;
}
export class FurniturePlacement {
    constructor({ scene, camera, canvas }) {
        Object.assign(this, { scene, camera, canvas });
        this.ghost = null;
        this.pointer = { x: 0, y: 0 };
        this.valid = false;
        this.angle = 0;
    }
    get active() {
        return this.ghost !== null;
    }
    start(item) {
        if (this.active)
            return;
        this.item = item;
        this.angle = 0;
        this.valid = false;
        this.material = new oo({
            color: 0xff4444, transparent: true, opacity: .38,
            depthWrite: false, side: 2,
        });
        this.ghost = item.object.clone(true);
        this.ghost.matrixAutoUpdate = true;
        this.ghost.name = 'placement-preview';
        this.ghost.traverse(object => {
            object.layers.set(0);
            object.castShadow = false;
            object.receiveShadow = false;
            if (object.isMesh)
                object.material = this.material;
            if (object.isLight)
                object.visible = false;
        });
        this.scene.add(this.ghost);
        item.parent.updateWorldMatrix(true, false);
        const pose = new W().compose(item.position, item.quaternion, item.scale);
        pose.premultiply(item.parent.matrixWorld);
        pose.decompose(this.ghost.position, this.ghost.quaternion, this.ghost.scale);
        this.baseRotation = this.ghost.quaternion.clone();
        this.ghost.updateMatrixWorld(true);
        const inverse = this.ghost.matrixWorld.clone().invert();
        this.localBounds = new yr();
        this.ghost.traverse(mesh => {
            if (!mesh.isMesh)
                return;
            mesh.geometry.computeBoundingBox();
            const transform = new W().multiplyMatrices(inverse, mesh.matrixWorld);
            this.localBounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(transform));
        });
        this.surfaces = [];
        this.scene.traverse(mesh => {
            if (!mesh.isMesh || mesh.isSkinnedMesh || belongsTo(mesh, this.camera) ||
                belongsTo(mesh, this.ghost) || belongsTo(mesh, item.object))
                return;
            mesh.geometry.computeBoundingBox();
            this.surfaces.push(mesh);
        });
        item.object.visible = false;
        this.pointer = { x: 0, y: 0 };
        this.update();
    }
    movePointer(event) {
        if (document.pointerLockElement === this.canvas)
            return;
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = (event.clientX - rect.left) / rect.width * 2 - 1;
        this.pointer.y = -(event.clientY - rect.top) / rect.height * 2 + 1;
    }
    rotate(delta, shift = false) {
        if (!this.active || !delta)
            return;
        if (shift) {
            this.angle = (Math.round(this.angle / (Math.PI / 2)) + Math.sign(delta)) * Math.PI / 2;
        }
        else {
            this.angle += delta * .003;
        }
        this.update();
    }
    ray() {
        const origin = this.camera.getWorldPosition(new z());
        const locked = document.pointerLockElement === this.canvas;
        const point = new z(locked ? 0 : this.pointer.x, locked ? 0 : this.pointer.y, .5).unproject(this.camera);
        return new ao(origin, point.sub(origin).normalize());
    }
    update() {
        if (!this.active)
            return;
        this.scene.updateMatrixWorld(true);
        this.camera.updateMatrixWorld(true);
        const ray = this.ray();
        const hits = [];
        for (const mesh of this.surfaces) {
            if (!visibleInScene(mesh, this.scene))
                continue;
            const bounds = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
            const hit = ray.intersectBox(bounds, new z());
            if (!hit || hit.distanceTo(ray.origin) > 6)
                continue;
            mesh.raycast({ ray, near: .15, far: 6 }, hits);
        }
        hits.sort((a, b) => a.distance - b.distance);
        const hit = hits[0];
        this.valid = false;
        if (!hit?.face) {
            this.ghost.position.copy(ray.origin).addScaledVector(ray.direction, 2);
            this.paint();
            return;
        }
        const normal = hit.face.normal.clone().applyNormalMatrix(new B().getNormalMatrix(hit.object.matrixWorld));
        const floor = normal.y > .7;
        const wall = Math.abs(normal.y) < .15;
        this.ghost.quaternion.copy(this.baseRotation);
        if (wall) {
            this.ghost.quaternion.premultiply(new tt().setFromAxisAngle(UP, Math.atan2(normal.x, normal.z)));
        }
        this.ghost.quaternion.multiply(new tt().setFromAxisAngle(UP, this.angle));
        this.ghost.updateMatrixWorld(true);
        const point = new z(snap(hit.point.x), floor ? hit.point.y : snap(hit.point.y), snap(hit.point.z));
        const bounds = new yr().setFromObject(this.ghost);
        this.ghost.position.add(point.clone().sub(bounds.getCenter(new z())));
        this.ghost.updateMatrixWorld(true);
        bounds.setFromObject(this.ghost);
        const near = new z(normal.x >= 0 ? bounds.min.x : bounds.max.x, normal.y >= 0 ? bounds.min.y : bounds.max.y, normal.z >= 0 ? bounds.min.z : bounds.max.z);
        this.ghost.position.addScaledVector(normal, hit.point.dot(normal) - near.dot(normal) + .006);
        this.ghost.updateMatrixWorld(true);
        this.valid = (floor || wall) && !this.collides();
        this.paint();
    }
    collides() {
        const worldBounds = inset(new yr().setFromObject(this.ghost));
        const bounds = inset(this.localBounds.clone());
        const inverse = this.ghost.matrixWorld.clone().invert();
        const a = new z(), b = new z(), c = new z();
        for (const mesh of this.surfaces) {
            if (!visibleInScene(mesh, this.scene))
                continue;
            const geometry = mesh.geometry;
            if (!worldBounds.intersectsBox(geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)))
                continue;
            const transform = new W().multiplyMatrices(inverse, mesh.matrixWorld);
            const positions = geometry.attributes.position;
            const indices = geometry.index;
            const count = indices?.count ?? positions.count;
            for (let index = 0; index < count; index += 3) {
                a.fromBufferAttribute(positions, indices ? indices.getX(index) : index).applyMatrix4(transform);
                b.fromBufferAttribute(positions, indices ? indices.getX(index + 1) : index + 1).applyMatrix4(transform);
                c.fromBufferAttribute(positions, indices ? indices.getX(index + 2) : index + 2).applyMatrix4(transform);
                if (bounds.intersectsTriangle({ a, b, c }))
                    return true;
            }
        }
        return false;
    }
    paint() {
        this.material.color.setHex(this.valid ? 0x43ef86 : 0xff4444);
    }
    confirm() {
        if (this.active)
            this.update();
        if (!this.active || !this.valid)
            return false;
        const object = this.item.object;
        this.scene.attach(object);
        object.position.copy(this.ghost.position);
        object.quaternion.copy(this.ghost.quaternion);
        object.scale.copy(this.ghost.scale);
        this.item.parent.attach(object);
        object.visible = true;
        this.finish();
        return true;
    }
    finish() {
        if (!this.active)
            return;
        this.item.object.visible = true;
        this.ghost.removeFromParent();
        this.material.dispose();
        this.ghost = null;
        this.item = null;
        this.surfaces = [];
        this.valid = false;
    }
}
