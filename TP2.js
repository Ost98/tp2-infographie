/**
*	[CORREA RUIZ]
*	[DAVID]
*	[20254646]
*/

import * as THREE from 'three';

import Stats from './libs/stats.module.js';

import { ColladaLoader } from 'ColladaLoader';

import { OrbitControls } from 'OrbitControls'

//SPECIAL IMPORT
// THREEx.KeyboardState.js keep the current state of the keyboard.
// It is possible to query it at any time. No need of an event.
// This is particularly convenient in loop driven case, like in
// 3D demos or games.
//
// # Usage
//
// **Step 1**: Create the object
//
// ```var keyboard	= new THREEx.KeyboardState();```
//
// **Step 2**: Query the keyboard state
//
// This will return true if shift and A are pressed, false otherwise
//
// ```keyboard.pressed("shift+A")```
//
// **Step 3**: Stop listening to the keyboard
//
// ```keyboard.destroy()```
//
// NOTE: this library may be nice as standaline. independant from three.js
// - rename it keyboardForGame
//
// # Code
//

/** @namespace */
var THREEx = THREEx || {};

/**
 * - NOTE: it would be quite easy to push event-driven too
 *   - microevent.js for events handling
 *   - in this._onkeyChange, generate a string from the DOM event
 *   - use this as event name
 */
THREEx.KeyboardState = function (domElement) {
    this.domElement = domElement || document;
    // to store the current state
    this.keyCodes = {};
    this.modifiers = {};

    // create callback to bind/unbind keyboard events
    var _this = this;
    this._onKeyDown = function (event) {
        _this._onKeyChange(event)
    }
    this._onKeyUp = function (event) {
        _this._onKeyChange(event)
    }

    // bind keyEvents
    this.domElement.addEventListener("keydown", this._onKeyDown, false);
    this.domElement.addEventListener("keyup", this._onKeyUp, false);

    // create callback to bind/unbind window blur event
    this._onBlur = function () {
        for (var prop in _this.keyCodes)
            _this.keyCodes[prop] = false;
        for (var prop in _this.modifiers)
            _this.modifiers[prop] = false;
    }

    // bind window blur
    window.addEventListener("blur", this._onBlur, false);
}

/**
 * To stop listening of the keyboard events
 */
THREEx.KeyboardState.prototype.destroy = function () {
    // unbind keyEvents
    this.domElement.removeEventListener("keydown", this._onKeyDown, false);
    this.domElement.removeEventListener("keyup", this._onKeyUp, false);

    // unbind window blur event
    window.removeEventListener("blur", this._onBlur, false);
}

THREEx.KeyboardState.MODIFIERS = ['shift', 'ctrl', 'alt', 'meta'];
THREEx.KeyboardState.ALIAS = {
    'left': 37,
    'up': 38,
    'right': 39,
    'down': 40,
    'space': 32,
    'pageup': 33,
    'pagedown': 34,
    'tab': 9,
    'escape': 27
};

/**
 * to process the keyboard dom event
 */
THREEx.KeyboardState.prototype._onKeyChange = function (event) {
    // log to debug
    //console.log("onKeyChange", event, event.keyCode, event.shiftKey, event.ctrlKey, event.altKey, event.metaKey)

    // update this.keyCodes
    var keyCode = event.keyCode
        var pressed = event.type === 'keydown' ? true : false
        this.keyCodes[keyCode] = pressed
        // update this.modifiers
        this.modifiers['shift'] = event.shiftKey
        this.modifiers['ctrl'] = event.ctrlKey
        this.modifiers['alt'] = event.altKey
        this.modifiers['meta'] = event.metaKey
}

/**
 * query keyboard state to know if a key is pressed of not
 *
 * @param {String} keyDesc the description of the key. format : modifiers+key e.g shift+A
 * @returns {Boolean} true if the key is pressed, false otherwise
 */
THREEx.KeyboardState.prototype.pressed = function (keyDesc) {
    var keys = keyDesc.split("+");
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i]
            var pressed = false
            if (THREEx.KeyboardState.MODIFIERS.indexOf(key) !== -1) {
                pressed = this.modifiers[key];
            } else if (Object.keys(THREEx.KeyboardState.ALIAS).indexOf(key) != -1) {
                pressed = this.keyCodes[THREEx.KeyboardState.ALIAS[key]];
            } else {
                pressed = this.keyCodes[key.toUpperCase().charCodeAt(0)]
            }
            if (!pressed)
                return false;
    };
    return true;
}

/**
 * return true if an event match a keyDesc
 * @param  {KeyboardEvent} event   keyboard event
 * @param  {String} keyDesc string description of the key
 * @return {Boolean}         true if the event match keyDesc, false otherwise
 */
THREEx.KeyboardState.prototype.eventMatches = function (event, keyDesc) {
    var aliases = THREEx.KeyboardState.ALIAS
        var aliasKeys = Object.keys(aliases)
        var keys = keyDesc.split("+")
        // log to debug
        // console.log("eventMatches", event, event.keyCode, event.shiftKey, event.ctrlKey, event.altKey, event.metaKey)
        for (var i = 0; i < keys.length; i++) {
            var key = keys[i];
            var pressed = false;
            if (key === 'shift') {
                pressed = (event.shiftKey ? true : false)
            } else if (key === 'ctrl') {
                pressed = (event.ctrlKey ? true : false)
            } else if (key === 'alt') {
                pressed = (event.altKey ? true : false)
            } else if (key === 'meta') {
                pressed = (event.metaKey ? true : false)
            } else if (aliasKeys.indexOf(key) !== -1) {
                pressed = (event.keyCode === aliases[key] ? true : false);
            } else if (event.keyCode === key.toUpperCase().charCodeAt(0)) {
                pressed = true;
            }
            if (!pressed)
                return false;
        }
        return true;
}

let container, stats, clock, controls;
let lights, camera, scene, renderer, human, humanGeometry, humanMaterial, humanMesh, robot;
let skinWeight, skinIndices, boneArray, realBones, boneDict, centerOfMass;

THREE.Object3D.prototype.setMatrix = function (m) {
    this.matrixAutoUpdate = false;
    this.matrix.copy(m);
    this.matrix.decompose(this.position, this.quaternion, this.scale);
};


class Robot {
    constructor(h) {
this.spineLength = 0.65305 ;
        this.chestLength =0.46487;
        this.neckLength = 0.24523
        this.headLength = 0.39284;

        this.armLength = 0.72111;
        this.forearmLength = 0.61242;
        this.legLength = 1.16245;
        this.shinLength = 1.03432;

        this.armLeftRotation = realBones[4].rotation;
        this.forearmLeftRotation = realBones[5].rotation;
        this.armRightRotation  = realBones[6].rotation;
        this.forearmRightRotation = realBones[7].rotation;

        this.legLeftRotation = realBones[8].rotation;
        this.shinLeftRotation = realBones[9].rotation;
        this.legRightRotation = realBones[10].rotation;
        this.shinRightRotation = realBones[11].rotation;

        this.spineTranslation = realBones[0].position;
        this.chestTranslation = realBones[1].position;
        this.neckTranslation = realBones[2].position;
        this.headTranslation = realBones[3].position;
        this.armLeftTranslation = realBones[4].position;
        this.forearmLeftTranslation =  realBones[5].position;
        this.armRightTranslation  = realBones[6].position;
        this.forearmTranslation = realBones[7].position;

        this.legLeftTranslation =  realBones[8].position;
        this.shinLeftTranslation =  realBones[9].position;
        this.legRightTranslation=  realBones[10].position;
        this.shinRightTranslation =  realBones[11].position;


        this.bodyWidth = 0.2;
        this.bodyDepth = 0.2;


        this.neckRadius = 0.1;

        this.headRadius = 0.32;


        this.legRadius = 0.10;
        this.thighRadius = 0.1;
        this.footDepth = 0.4;
        this.footWidth = 0.25;

        this.armRadius = 0.10;

        this.handRadius = 0.1;

        // Material
        this.material = new THREE.MeshNormalMaterial();
        this.human = h;
        // Initial pose
        this.initialize()
    }

    initialize() {
      // Spine geomerty
        var spineGeometry = new THREE.CylinderGeometry(0.5*this.bodyWidth / 2, this.bodyWidth / 2,this.spineLength, 64);
        if (!this.hasOwnProperty("spine"))
            this.spine = new THREE.Mesh(spineGeometry, this.material);

        var chestGeometry = new THREE.CylinderGeometry(0.5*this.bodyWidth / 2, this.bodyWidth / 2, this.chestLength, 64);
         if (!this.hasOwnProperty("chest"))
            this.chest = new THREE.Mesh(chestGeometry, this.material);

        // Neck geomerty
        var neckGeometry = new THREE.CylinderGeometry(0.5*this.neckRadius, this.neckRadius, this.neckLength, 64);
        if (!this.hasOwnProperty("neck"))
            this.neck = new THREE.Mesh(neckGeometry, this.material);

        // Head geomerty
        var headGeometry = new THREE.SphereGeometry(this.headLength/2, 64, 3);
        if (!this.hasOwnProperty("head"))
            this.head = new THREE.Mesh(headGeometry, this.material);

        // Left arm geometry
        const armGeometry = new THREE.CylinderGeometry(this.armRadius, this.armRadius, this.armLength, 32);
        if (!this.hasOwnProperty("armLeft"))
            this.armLeft = new THREE.Mesh(armGeometry, this.material);

        // Right arm geometry
        if (!this.hasOwnProperty("armRight"))
            this.armRight = new THREE.Mesh(armGeometry, this.material);

        // Left Forearm geometry
        const forearmGeometry = new THREE.CylinderGeometry(this.armRadius * 0.9, this.armRadius * 0.9, this.forearmLength, 32);
        if (!this.hasOwnProperty("forearmLeft"))
            this.forearmLeft = new THREE.Mesh(forearmGeometry, this.material);
        
        // Right Forearm geometry
        if (!this.hasOwnProperty("forearmRight"))
            this.forearmRight = new THREE.Mesh(forearmGeometry, this.material);

        // Left hand geometry
        const handGeometry = new THREE.SphereGeometry(this.handRadius, 32, 32);
        if (!this.hasOwnProperty("handLeft"))
            this.handLeft = new THREE.Mesh(handGeometry, this.material);

        // Right hand geometry
        if (!this.hasOwnProperty("handRight"))
            this.handRight = new THREE.Mesh(handGeometry, this.material);

        // Left leg geometry
        const legGeometry = new THREE.CylinderGeometry(this.legRadius, this.legRadius, this.legLength, 32);
        if (!this.hasOwnProperty("legLeft"))
            this.legLeft = new THREE.Mesh(legGeometry, this.material);

        // Right leg geometry
        if (!this.hasOwnProperty("legRight"))
            this.legRight = new THREE.Mesh(legGeometry, this.material);

        // Left shin geometry
        const shinGeometry = new THREE.CylinderGeometry(this.legRadius * 0.9, this.legRadius * 0.9, this.shinLength, 32);
        if (!this.hasOwnProperty("shinLeft"))
            this.shinLeft = new THREE.Mesh(shinGeometry, this.material);

        // Right shin geometry
        if (!this.hasOwnProperty("shinRight"))
            this.shinRight = new THREE.Mesh(shinGeometry, this.material);

        // Left foot geometry
        const footGeometry = new THREE.BoxGeometry(this.footWidth, this.footDepth / 2, this.footDepth);
        if (!this.hasOwnProperty("footLeft"))
            this.footLeft = new THREE.Mesh(footGeometry, this.material);

        // Right foot geometry
        if (!this.hasOwnProperty("footRight"))
            this.footRight = new THREE.Mesh(footGeometry, this.material);

        // Spine matrix
        this.spineMatrix = new THREE.Matrix4().set(

                1, 0, 0, 0,
                0, 1, 0, this.spineTranslation.y+this.spineLength/2,
                0, 0, 1, 0,
                0, 0, 0, 1);
        this.chestMatrix = new THREE.Matrix4().set(

                1, 0, 0, 0,
                0, 1, 0, this.chestTranslation.y-this.spineLength/2+this.chestLength/2,
                0, 0, 1, 0,
                0, 0, 0, 1);
        var chestMatrix =  new THREE.Matrix4().multiplyMatrices(this.spineMatrix, this.chestMatrix);


        // Neck matrix
        this.neckMatrix = new THREE.Matrix4().set(
                1, 0, 0, 0,
                0, 1, 0, this.neckTranslation.y-this.chestLength/2+this.neckLength/2,
                0, 0, 1, 0,
                0, 0, 0, 1);
        var neckMatrix = new THREE.Matrix4().multiplyMatrices(chestMatrix, this.neckMatrix);


        // Head matrix
        this.headMatrix = new THREE.Matrix4().set(
                1, 0, 0, 0,
                0, 1, 0, this.headTranslation.y-this.neckLength/2+this.headLength/2,
                0, 0, 1, 0,
                0, 0, 0, 1);
        var headMatrix = new THREE.Matrix4().multiplyMatrices(neckMatrix, this.headMatrix);

        // Left arm matrix
        const shoulderOffset = this.bodyWidth * 0.8;
        const armOffsetXLeft = -this.bodyWidth / 2 - this.armRadius - shoulderOffset;
        const armOffsetYLeft = this.chestLength / 2;
        const shoulderTranslationLeft = translation(armOffsetXLeft, armOffsetYLeft, 0);
        const armRotationLeft = rotZ(-50 * Math.PI / 180);

        const armOffsetFromShoulder = translation(0, -this.armLength / 2, 0);
        const armMatrixLeft = new THREE.Matrix4()
            .multiplyMatrices(chestMatrix, shoulderTranslationLeft)
            .multiply(armRotationLeft)
            .multiply(armOffsetFromShoulder);

        // Right arm matrix
        const armOffsetXRight = this.bodyWidth / 2 + this.armRadius + shoulderOffset;
        const armOffsetYRight = this.chestLength / 2;
        const shoulderTranslationRight = translation(armOffsetXRight, armOffsetYRight, 0);
        const armRotationRight = rotZ(50 * Math.PI / 180);

        const armOffsetFromShoulderRight = translation(0, -this.armLength / 2, 0);
        const armMatrixRight = new THREE.Matrix4()
            .multiplyMatrices(chestMatrix, shoulderTranslationRight)
            .multiply(armRotationRight)
            .multiply(armOffsetFromShoulderRight);

        // Left forearm matrix
        const forearmOffsetYLeft = -this.armLength / 2 - this.forearmLength / 2;
        const forearmTranslationLeft = translation(0, forearmOffsetYLeft, 0);
        const forearmMatrixLeft = new THREE.Matrix4().multiplyMatrices(armMatrixLeft, forearmTranslationLeft);

        // Right forearm matrix
        const forearmOffsetYRight = -this.armLength / 2 - this.forearmLength / 2;
        const forearmTranslationRight = translation(0, forearmOffsetYRight, 0);
        const forearmMatrixRight = new THREE.Matrix4().multiplyMatrices(armMatrixRight, forearmTranslationRight);

        // Left hand matrix
        const handOffsetYLeft = -this.forearmLength / 2 - this.handRadius;
        const handTranslationLeft = translation(0, handOffsetYLeft, 0);
        const handMatrixLeft = new THREE.Matrix4().multiplyMatrices(forearmMatrixLeft, handTranslationLeft);

        // Right hand matrix
        const handOffsetYRight = -this.forearmLength / 2 - this.handRadius;
        const handTranslationRight = translation(0, handOffsetYRight, 0);
        const handMatrixRight = new THREE.Matrix4().multiplyMatrices(forearmMatrixRight, handTranslationRight);

        // Spine bottom Y position
        const spineBottomY = -this.spineLength / 2;
        const hipOffset = this.bodyWidth * 0.8;
        const legOffsetXLeft = -this.bodyWidth / 4 - hipOffset;
        const legOffsetXRight = this.bodyWidth / 4 + hipOffset;

        // Translation de la jambe gauche
        const legTranslationLeft = translation(legOffsetXLeft, spineBottomY - this.legLength / 2, 0);
        const legMatrixLeft = new THREE.Matrix4().multiplyMatrices(this.spineMatrix, legTranslationLeft);

        // Translation de la jambe droite
        const legTranslationRight = translation(legOffsetXRight, spineBottomY - this.legLength / 2, 0);
        const legMatrixRight = new THREE.Matrix4().multiplyMatrices(this.spineMatrix, legTranslationRight);

        // Translation du tibia gauche
        const shinOffsetYLeft = -this.legLength / 2 - this.shinLength / 2;
        const shinTranslationLeft = translation(0, shinOffsetYLeft, 0);
        const shinMatrixLeft = new THREE.Matrix4().multiplyMatrices(legMatrixLeft, shinTranslationLeft);

        // Translation du tibia droit
        const shinOffsetYRight = -this.legLength / 2 - this.shinLength / 2;
        const shinTranslationRight = translation(0, shinOffsetYRight, 0);
        const shinMatrixRight = new THREE.Matrix4().multiplyMatrices(legMatrixRight, shinTranslationRight);

        // Translation du pied gauche
        const footOffsetYLeft = -this.shinLength / 2 - this.footDepth / 4;
        const footTranslationLeft = translation(0, footOffsetYLeft, this.footDepth / 4); // pied vers l’avant
        const footMatrixLeft = new THREE.Matrix4().multiplyMatrices(shinMatrixLeft, footTranslationLeft);

        // Translation du pied droit
        const footOffsetYRight = -this.shinLength / 2 - this.footDepth / 4;
        const footTranslationRight = translation(0, footOffsetYRight, this.footDepth / 4);
        const footMatrixRight = new THREE.Matrix4().multiplyMatrices(shinMatrixRight, footTranslationRight);

        // Apply transformation
        this.spine.setMatrix(this.spineMatrix);

        if (scene.getObjectById(this.spine.id) === undefined)
            scene.add(this.spine);

        this.chest.setMatrix(chestMatrix);

        if (scene.getObjectById(this.chest.id) === undefined)
            scene.add(this.chest);

        this.neck.setMatrix(neckMatrix);
        if (scene.getObjectById(this.neck.id) === undefined)
            scene.add(this.neck);

        this.head.setMatrix(headMatrix);
        if (scene.getObjectById(this.head.id) === undefined)
            scene.add(this.head);

        this.armLeft.setMatrix(armMatrixLeft);
        if (scene.getObjectById(this.armLeft.id) === undefined)
            scene.add(this.armLeft);

        this.forearmLeft.setMatrix(forearmMatrixLeft);
        if (scene.getObjectById(this.forearmLeft.id) === undefined)
            scene.add(this.forearmLeft);

        this.handLeft.setMatrix(handMatrixLeft);
        if (scene.getObjectById(this.handLeft.id) === undefined)
            scene.add(this.handLeft);

        this.armRight.setMatrix(armMatrixRight);
        if (scene.getObjectById(this.armRight.id) === undefined)
            scene.add(this.armRight);

        this.forearmRight.setMatrix(forearmMatrixRight);
        if (scene.getObjectById(this.forearmRight.id) === undefined)
            scene.add(this.forearmRight);

        this.handRight.setMatrix(handMatrixRight);
        if (scene.getObjectById(this.handRight.id) === undefined)
            scene.add(this.handRight);

        this.legLeft.setMatrix(legMatrixLeft);
        if (scene.getObjectById(this.legLeft.id) === undefined)
            scene.add(this.legLeft);

        this.shinLeft.setMatrix(shinMatrixLeft);
        if (scene.getObjectById(this.shinLeft.id) === undefined)
            scene.add(this.shinLeft);

        this.footLeft.setMatrix(footMatrixLeft);
        if (scene.getObjectById(this.footLeft.id) === undefined)
            scene.add(this.footLeft);

        this.legRight.setMatrix(legMatrixRight);
        if (scene.getObjectById(this.legRight.id) === undefined)
            scene.add(this.legRight);

        this.shinRight.setMatrix(shinMatrixRight);
        if (scene.getObjectById(this.shinRight.id) === undefined)
            scene.add(this.shinRight);

        this.footRight.setMatrix(footMatrixRight);
        if (scene.getObjectById(this.footRight.id) === undefined)
            scene.add(this.footRight);


    }

    // Auxiliar function to rotate a part around a pivot point
    rotatePart(part, pivot, rotationMatrix){
    const T1 = translation(pivot.x, pivot.y, pivot.z);
    const T2 = translation(-pivot.x, -pivot.y, -pivot.z);

    const newMatrix = new THREE.Matrix4()
        .multiplyMatrices(T1, rotationMatrix)
        .multiply(T2)
        .multiply(part.matrix);

    part.setMatrix(newMatrix);
    }


    // Functions to rotate robot parts
    rotateLeftArm(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const shoulderLocal = new THREE.Vector3(0, this.armLength / 2, 0);
    const shoulderWorld = shoulderLocal.clone().applyMatrix4(this.armLeft.matrix);

    this.rotatePart(this.armLeft, shoulderWorld, rotationMatrix);
    this.rotatePart(this.forearmLeft, shoulderWorld, rotationMatrix);
    this.rotatePart(this.handLeft, shoulderWorld, rotationMatrix);
    }

    rotateLeftForearm(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const elbowLocal = new THREE.Vector3(0, -this.armLength / 2, 0);
    const elbowWorld = elbowLocal.clone().applyMatrix4(this.armLeft.matrix);

    this.rotatePart(this.forearmLeft, elbowWorld, rotationMatrix);
    this.rotatePart(this.handLeft, elbowWorld, rotationMatrix);
    }

    rotateRightArm(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const shoulderLocal = new THREE.Vector3(0, this.armLength / 2, 0);
    const shoulderWorld = shoulderLocal.clone().applyMatrix4(this.armRight.matrix);

    this.rotatePart(this.armRight, shoulderWorld, rotationMatrix);
    this.rotatePart(this.forearmRight, shoulderWorld, rotationMatrix);
    this.rotatePart(this.handRight, shoulderWorld, rotationMatrix);
    }

    rotateRightForearm(angle, axis) {
        let rotationMatrix;
        if (axis === 'x') {
            rotationMatrix = rotX(angle);
        } else if (axis === 'y') {
            rotationMatrix = rotY(angle);
        } else {
            rotationMatrix = rotZ(angle);
        }

        const elbowLocal = new THREE.Vector3(0, -this.armLength / 2, 0);
        const elbowWorld = elbowLocal.clone().applyMatrix4(this.armRight.matrix);

        this.rotatePart(this.forearmRight, elbowWorld, rotationMatrix);
        this.rotatePart(this.handRight, elbowWorld, rotationMatrix);
    }

    rotateLeftLeg(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const hipLocal = new THREE.Vector3(0, this.legLength / 2, 0);
    const hipWorld = hipLocal.clone().applyMatrix4(this.legLeft.matrix);

    this.rotatePart(this.legLeft, hipWorld, rotationMatrix);
    this.rotatePart(this.shinLeft, hipWorld, rotationMatrix);
    this.rotatePart(this.footLeft, hipWorld, rotationMatrix);
    }

    rotateLeftShin(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const kneeLocal = new THREE.Vector3(0, -this.legLength / 2, 0);
    const kneeWorld = kneeLocal.clone().applyMatrix4(this.legLeft.matrix);

    this.rotatePart(this.shinLeft, kneeWorld, rotationMatrix);
    this.rotatePart(this.footLeft, kneeWorld, rotationMatrix);
    }

    rotateRightLeg(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const hipLocal = new THREE.Vector3(0, this.legLength / 2, 0);
    const hipWorld = hipLocal.clone().applyMatrix4(this.legRight.matrix);

    this.rotatePart(this.legRight, hipWorld, rotationMatrix);
    this.rotatePart(this.shinRight, hipWorld, rotationMatrix);
    this.rotatePart(this.footRight, hipWorld, rotationMatrix);
    }

    rotateRightShin(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const kneeLocal = new THREE.Vector3(0, -this.legLength / 2, 0);
    const kneeWorld = kneeLocal.clone().applyMatrix4(this.legRight.matrix);

    this.rotatePart(this.shinRight, kneeWorld, rotationMatrix);
    this.rotatePart(this.footRight, kneeWorld, rotationMatrix);
    }

    rotateLeftFoot(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const ankleLocal = new THREE.Vector3(0, -this.shinLength / 2, 0);
    const ankleWorld = ankleLocal.clone().applyMatrix4(this.shinLeft.matrix);

    this.rotatePart(this.footLeft, ankleWorld, rotationMatrix);
    }

    rotateRightFoot(angle, axis) {
    let rotationMatrix;
    if (axis === 'x') {
        rotationMatrix = rotX(angle);
    } else if (axis === 'y') {
        rotationMatrix = rotY(angle);
    } else {
        rotationMatrix = rotZ(angle);
    }

    const ankleLocal = new THREE.Vector3(0, -this.shinLength / 2, 0);
    const ankleWorld = ankleLocal.clone().applyMatrix4(this.shinRight.matrix);

    this.rotatePart(this.footRight, ankleWorld, rotationMatrix);
    }

    hideRobot() {
        this.spine.visible = false;
        this.chest.visible = false;
        this.neck.visible = false;
        this.head.visible = false;
        this.armLeft.visible = false;
        this.forearmLeft.visible = false;
        this.handLeft.visible = false;
        this.armRight.visible = false;
        this.forearmRight.visible = false;
        this.handRight.visible = false;
        this.legLeft.visible = false;
        this.shinLeft.visible = false;
        this.footLeft.visible = false;
        this.legRight.visible = false;
        this.shinRight.visible = false;
        this.footRight.visible = false;
    }
    hideHuman() {
        this.human.visible = false;
    }

    showRobot() {
        this.spine.visible = true;
        this.chest.visible = true;
        this.neck.visible = true;
        this.head.visible = true;
        this.armLeft.visible = true;
        this.forearmLeft.visible = true;
        this.handLeft.visible = true;
        this.armRight.visible = true;
        this.forearmRight.visible = true;
        this.handRight.visible = true;
        this.legLeft.visible = true;
        this.shinLeft.visible = true;
        this.footLeft.visible = true;
        this.legRight.visible = true;
        this.shinRight.visible = true;
        this.footRight.visible = true;

    }
    showHuman() {
        this.human.visible = true;
    }
    

    pose1(){
        // TODO DEFINIR LA PREMIERE POSE ICI

        this.initialize(); 

        this.rotateLeftArm(-Math.PI / 4, 'x');
        this.rotateLeftForearm(-Math.PI / 6, 'x');

        this.rotateRightArm(Math.PI / 6, 'x');
        this.rotateRightForearm(-Math.PI / 3, 'x');

        this.rotateLeftLeg(Math.PI / 12, 'x');
        this.rotateLeftShin(Math.PI / 6, 'x');

        this.rotateRightLeg(-Math.PI / 8, 'x');
        this.rotateRightShin(Math.PI / 5, 'x');

        this.rotateLeftFoot(-Math.PI / 4, 'x');
        this.rotateRightFoot(Math.PI / 4, 'x');

    }

    pose2(){
        // TODO DEFINIR LA DEUXIEME POSE ICI
        this.initialize();

        this.rotateLeftArm(Math.PI / 3, 'x');
        this.rotateLeftForearm(-Math.PI / 4, 'x');

        this.rotateRightArm(-Math.PI / 4, 'x');
        this.rotateRightForearm(-Math.PI / 6, 'x');

        this.rotateLeftLeg(-Math.PI / 8, 'x');
        this.rotateLeftShin(Math.PI / 6, 'x');

        this.rotateRightLeg(Math.PI / 12, 'x');
        this.rotateRightShin(Math.PI / 5, 'x');

        this.rotateLeftFoot(Math.PI / 6, 'x');
        this.rotateRightFoot(-Math.PI / 6, 'x');
    }

    pose3() {
        // KNEELING POSE - Robot on one knee
        this.initialize();

        this.rotateLeftArm(-Math.PI / 6, 'x');
        this.rotateLeftArm(-Math.PI / 8, 'z'); 
        this.rotateLeftForearm(-Math.PI / 4, 'x');

        this.rotateRightArm(Math.PI / 8, 'x');
        this.rotateRightArm(Math.PI / 8, 'z');
        this.rotateRightForearm(-Math.PI / 3, 'x');

        this.rotateLeftLeg(-Math.PI / 8, 'x');
        this.rotateLeftShin(Math.PI / 6, 'x');
        this.rotateLeftFoot(Math.PI / 12, 'x');

        this.rotateRightLeg(-Math.PI / 3, 'x');
        this.rotateRightShin(Math.PI / 2.5, 'x');
        this.rotateRightFoot(Math.PI / 3, 'x');
    }

    pose4() {
        this.initialize();

        this.rotateLeftArm(-Math.PI / 2, 'x'); 
        this.rotateLeftArm(-Math.PI / 6, 'z');
        this.rotateLeftForearm(Math.PI / 8, 'x');

        this.rotateRightArm(-Math.PI / 2, 'x');
        this.rotateRightArm(Math.PI / 6, 'z');
        this.rotateRightForearm(Math.PI / 8, 'x');

        this.rotateLeftLeg(-Math.PI / 4, 'x');
        this.rotateLeftShin(Math.PI / 3, 'x');
        this.rotateLeftFoot(Math.PI / 6, 'x');

        this.rotateRightLeg(-Math.PI / 4, 'x');
        this.rotateRightShin(Math.PI / 3, 'x');
        this.rotateRightFoot(Math.PI / 6, 'x');
    }

    pose5() {
        this.initialize();

        this.rotateLeftArm(Math.PI / 3, 'x');
        this.rotateLeftArm(-Math.PI / 4, 'z');
        this.rotateLeftForearm(-Math.PI / 6, 'x');

        this.rotateRightArm(-Math.PI / 6, 'x');
        this.rotateRightArm(Math.PI / 3, 'z');
        this.rotateRightForearm(-Math.PI / 4, 'x');

        this.rotateLeftLeg(Math.PI / 6, 'x');
        this.rotateLeftShin(Math.PI / 2.2, 'x');
        this.rotateLeftFoot(Math.PI / 4, 'x');

        this.rotateRightLeg(Math.PI / 8, 'x');
        this.rotateRightShin(Math.PI / 2, 'x');
        this.rotateRightFoot(Math.PI / 4, 'x');
    }



    animate(t) {
    // Animation parameters
    const speed = 3.0;
    const cycleTime = t * speed;
    
    this.initialize();
    

    const legAmplitude = Math.PI / 3;
    const leftLegAngle = Math.sin(cycleTime) * legAmplitude;
    const rightLegAngle = Math.sin(cycleTime + Math.PI) * legAmplitude;


    this.rotateLeftLeg(leftLegAngle, 'x');
    this.rotateRightLeg(rightLegAngle, 'x');
    
    const shinAmplitude = Math.PI / 4;
    const leftShinAngle = Math.max(0, -Math.sin(cycleTime)) * shinAmplitude;
    const rightShinAngle = Math.max(0, -Math.sin(cycleTime + Math.PI)) * shinAmplitude;
    
    this.rotateLeftShin(leftShinAngle, 'x');
    this.rotateRightShin(rightShinAngle, 'x');
    
    // Ajustement des pieds pour le contact avec le sol
    const footCompensation = 0.3;
    this.rotateLeftFoot(leftLegAngle * footCompensation + leftShinAngle * 0.5, 'x');
    this.rotateRightFoot(rightLegAngle * footCompensation + rightShinAngle * 0.5, 'x');
    

    // Mouvement des bras en opposition aux jambes
    const armAmplitude = Math.PI / 4;
    const leftArmAngle = Math.sin(cycleTime + Math.PI) * armAmplitude;
    const rightArmAngle = Math.sin(cycleTime) * armAmplitude; 
    
    this.rotateLeftArm(leftArmAngle, 'x');
    this.rotateRightArm(rightArmAngle, 'x');
    
    // Mouvement des avant-bras
    const forearmAmplitude = Math.PI / 6;
    const leftForearmAngle = -Math.abs(Math.sin(cycleTime + Math.PI)) * forearmAmplitude;
    const rightForearmAngle = -Math.abs(Math.sin(cycleTime)) * forearmAmplitude;
    
    this.rotateLeftForearm(leftForearmAngle, 'x');
    this.rotateRightForearm(rightForearmAngle, 'x');
    }

}

var keyboard = new THREEx.KeyboardState();
var channel = 'p';
var pi = Math.PI;

function init() {

    container = document.getElementById('container');

    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.set(8, 10, 8);
    camera.lookAt(0, 3, 0);

    scene = new THREE.Scene();
    scene.add(camera);

    controls = new OrbitControls(camera, container);
    controls.enableDamping = true;
    controls.dampingFactor = 0.2;

    clock = new THREE.Clock();

    boneDict = {}

    boneArray = new Float32Array(12 * 16);

    humanMaterial = new THREE.ShaderMaterial({
        uniforms: {
            bones: {
                value: boneArray
            }
        }
    });

    const shaderLoader = new THREE.FileLoader();
    shaderLoader.load('glsl/human.vs.glsl',
        function (data) {
        humanMaterial.vertexShader = data;
    })
    shaderLoader.load('glsl/human.fs.glsl',
        function (data) {
        humanMaterial.fragmentShader = data;
    })

    // loading manager

    const loadingManager = new THREE.LoadingManager(function () {
        scene.add(humanMesh);
    });

    // collada
    humanGeometry = new THREE.BufferGeometry();
    const loader = new ColladaLoader(loadingManager);
    loader.load('./model/human.dae', function (collada) {
        skinIndices = collada.library.geometries['human-mesh'].build.triangles.data.attributes.skinIndex.array;
        skinWeight = collada.library.geometries['human-mesh'].build.triangles.data.attributes.skinWeight.array;
        realBones = collada.library.nodes.human.build.skeleton.bones;

        buildSkeleton();
        buildShaderBoneMatrix();
        humanGeometry.setAttribute('position', new THREE.BufferAttribute(collada.library.geometries['human-mesh'].build.triangles.data.attributes.position.array, 3));
        humanGeometry.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
        humanGeometry.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndices, 4));
        humanGeometry.setAttribute('normal', new THREE.BufferAttribute(collada.library.geometries['human-mesh'].build.triangles.data.attributes.normal.array, 3));

        humanMesh = new THREE.Mesh(humanGeometry, humanMaterial);
        robot = new Robot(humanMesh);
        robot.hideHuman();

    });

    //

    const ambientLight = new THREE.AmbientLight(0xcccccc, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 0).normalize();
    scene.add(directionalLight);

    //

    renderer = new THREE.WebGLRenderer();
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    //

    stats = new Stats();
    container.appendChild(stats.dom);

    //

    window.addEventListener('resize', onWindowResize);
    lights = [];
    lights[0] = new THREE.PointLight(0xffffff, 1, 0);
    lights[1] = new THREE.PointLight(0xffffff, 1, 0);
    lights[2] = new THREE.PointLight(0xffffff, 1, 0);

    lights[0].position.set(0, 200, 0);
    lights[1].position.set(100, 200, 100);
    lights[2].position.set( - 100,  - 200,  - 100);

    scene.add(lights[0]);
    scene.add(lights[1]);
    scene.add(lights[2]);

    var floorTexture = new THREE.TextureLoader().load('textures/hardwood2_diffuse.jpg');
    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(4, 4);

    var floorMaterial = new THREE.MeshBasicMaterial({
        map: floorTexture,
        side: THREE.DoubleSide
    });
    var floorGeometry = new THREE.PlaneGeometry(30, 30);
    var floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = Math.PI / 2;
    floor.position.y -= 2.5;
    scene.add(floor);

}


function buildSkeleton() {
    boneDict["Spine"] = new THREE.Bone();
    boneDict["Chest"] = new THREE.Bone();
    boneDict["Neck"] = new THREE.Bone();
    boneDict["Head"] = new THREE.Bone();
    boneDict["Arm_L"] = new THREE.Bone();
    boneDict["Forearm_L"] = new THREE.Bone();
    boneDict["Arm_R"] = new THREE.Bone();
    boneDict["Forearm_R"] = new THREE.Bone();
    boneDict["Leg_L"] = new THREE.Bone();
    boneDict["Shin_L"] = new THREE.Bone();
    boneDict["Leg_R"] = new THREE.Bone();
    boneDict["Shin_R"] = new THREE.Bone();

    boneDict['Chest'].matrixWorld = matMul(boneDict['Spine'].matrixWorld, realBones[1].matrix);
    boneDict['Neck'].matrixWorld = matMul(boneDict['Chest'].matrixWorld, realBones[2].matrix);
    boneDict['Head'].matrixWorld = matMul(boneDict['Neck'].matrixWorld, realBones[3].matrix);
    boneDict['Arm_L'].matrixWorld = matMul(boneDict['Chest'].matrixWorld, realBones[4].matrix);
    boneDict['Forearm_L'].matrixWorld = matMul(boneDict['Arm_L'].matrixWorld, realBones[5].matrix);
    boneDict['Arm_R'].matrixWorld = matMul(boneDict['Chest'].matrixWorld, realBones[6].matrix);
    boneDict['Forearm_R'].matrixWorld = matMul(boneDict['Arm_R'].matrixWorld, realBones[7].matrix);
    boneDict['Leg_L'].matrixWorld = matMul(boneDict['Spine'].matrixWorld, realBones[8].matrix);
    boneDict['Shin_L'].matrixWorld = matMul(boneDict['Leg_L'].matrixWorld, realBones[9].matrix);
    boneDict['Leg_R'].matrixWorld = matMul(boneDict['Spine'].matrixWorld, realBones[10].matrix);
    boneDict['Shin_R'].matrixWorld = matMul(boneDict['Leg_R'].matrixWorld, realBones[11].matrix);

}

/**
* Fills the Float32Array boneArray with the bone matrices to be passed to
* the vertex shader
*/
function buildShaderBoneMatrix() {
    var c = 0;
    for (var key in boneDict) {
        for (var i = 0; i < 16; i++) {
            boneArray[c++] = boneDict[key].matrix.elements[i];
        }
    }
}

function onWindowResize() {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);

}

function animate() {

    checkKeyboard();

    updateBody();
    requestAnimationFrame(animate);
    render();
    stats.update();

}

function render() {

    const delta = clock.getDelta();

    renderer.render(scene, camera);

}

/**
* Returns a new Matrix4 as a multiplcation of m1 and m2
*
* @param {Matrix4} m1 The first matrix
* @param {Matrix4} m2 The second matrix
* @return {Matrix4} m1 x m2
*/
function matMul(m1, m2) {
    return new THREE.Matrix4().multiplyMatrices(m1, m2);
}

/**
* Returns a new Matrix4 as a scalar multiplcation of s and m
*
* @param {number} s The scalar
* @param {Matrix4} m The  matrix
* @return {Matrix4} s * m2
*/
function scalarMul(s, m) {
    var r = m;
    return r.multiplyScalar(s)
}

/**
* Returns an array containing the x,y and z translation component
* of a transformation matrix
*
* @param {Matrix4} M The transformation matrix
* @return {Array} x,y,z translation components
*/
function getTranslationValues(M) {
    var elems = M.elements;
    return elems.slice(12, 15);
}

/**
* Returns a new Matrix4 as a translation matrix of [x,y,z]
*
* @param {number} x x component
* @param {number} y y component
* @param {number} z z component
* @return {Matrix4} The translation matrix of [x,y,z]
*/
function translation(x, y, z) {
    //TODO Définir cette fonction
    return new THREE.Matrix4().set(

        1, 0, 0, x,
        0, 1, 0, y,
        0, 0, 1, z,
        0, 0, 0, 1);
}

/**
* Returns a new Matrix4 as a rotation matrix of theta radians around the x-axis
*
* @param {number} theta The angle expressed in radians
* @return {Matrix4} The rotation matrix of theta rad around the x-axis
*/
function rotX(theta) {
    //TODO Définir cette fonction
    return new THREE.Matrix4().set(
        1, 0, 0, 0,
        0, cos(theta), -sin(theta), 0,
        0, sin(theta), cos(theta), 0,
        0, 0, 0, 1
    );
}

/**
* Returns a new Matrix4 as a rotation matrix of theta radians around the y-axis
*
* @param {number} theta The angle expressed in radians
* @return {Matrix4} The rotation matrix of theta rad around the y-axis
*/
function rotY(theta) {
    //TODO Définir cette fonction
    return new THREE.Matrix4().set(
        cos(theta), 0, sin(theta), 0,
        0, 1, 0, 0,
        -sin(theta), 0, cos(theta), 0,
        0, 0, 0, 1
    );
}

/**
* Returns a new Matrix4 as a rotation matrix of theta radians around the z-axis
*
* @param {number} theta The angle expressed in radians
* @return {Matrix4} The rotation matrix of theta rad around the z-axis
*/
function rotZ(theta) {
    //TODO Définir cette fonction
    return new THREE.Matrix4().set(
        cos(theta), -sin(theta), 0, 0,
        sin(theta), cos(theta), 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
    );
}

/**
* Returns a new Matrix4 as a scaling matrix with factors of x,y,z
*
* @param {number} x x component
* @param {number} y y component
* @param {number} z z component
* @return {Matrix4} The scaling matrix with factors of x,y,z
*/
function scale(x, y, z) {
    return new THREE.Matrix4().set(
        x, 0, 0, 0,
        0, y, 0, 0,
        0, 0, z, 0,
        0, 0, 0, 1
    );
}

function cos(angle) {
    return Math.cos(angle);
}

function sin(angle) {
    return Math.sin(angle);
}

function checkKeyboard() {
    for (var i = 0; i < 10; i++) {
        if (keyboard.pressed(i.toString())) {
            channel = i;
            break;
        }
    }
}


let lastChannel = null;

function updateBody() {
    if (channel !== lastChannel) {
        switch (channel) {
        case 0:
            // Animation de course - pas besoin de faire quoi que ce soit ici
            // L'animation sera appelée en continu ci-dessous
            break;

        // add poses here:
        case 1:
            robot.pose1();
            break;

        case 2:
            robot.pose2();
            break;

        case 3:
            robot.pose3();
            break;

        case 4:
            robot.pose4();
            break;

        case 5:
            robot.pose5();
            break;
        case 6:
            robot.hideRobot();
            break;
        case 7:
            robot.showRobot();
            break;
        case 8:
            robot.hideHuman();
            break;
        case 9:
            robot.showHuman();
            break;
        default:
            break;
        }
        lastChannel = channel;
    }
    
    // Appeler l'animation en continu si le channel 0 est sélectionné
    if (channel === 0) {
        const t = clock.getElapsedTime();
        robot.animate(t);
    }

    if (robot && realBones && boneDict) {
        
        const spineInvBind = new THREE.Matrix4().copy(realBones[0].matrixWorld).invert();
        boneDict['Spine'].matrix.multiplyMatrices(robot.spine.matrix, spineInvBind);
        
        const chestInvBind = new THREE.Matrix4().copy(realBones[1].matrixWorld).invert();
        boneDict['Chest'].matrix.multiplyMatrices(robot.chest.matrix, chestInvBind);
        
        const neckInvBind = new THREE.Matrix4().copy(realBones[2].matrixWorld).invert();
        boneDict['Neck'].matrix.multiplyMatrices(robot.neck.matrix, neckInvBind);
        
        const headInvBind = new THREE.Matrix4().copy(realBones[3].matrixWorld).invert();
        boneDict['Head'].matrix.multiplyMatrices(robot.head.matrix, headInvBind);
        
        const armLInvBind = new THREE.Matrix4().copy(realBones[4].matrixWorld).invert();
        boneDict['Arm_L'].matrix.multiplyMatrices(robot.armLeft.matrix, armLInvBind);
        
        const forearmLInvBind = new THREE.Matrix4().copy(realBones[5].matrixWorld).invert();
        boneDict['Forearm_L'].matrix.multiplyMatrices(robot.forearmLeft.matrix, forearmLInvBind);
        
        const armRInvBind = new THREE.Matrix4().copy(realBones[6].matrixWorld).invert();
        boneDict['Arm_R'].matrix.multiplyMatrices(robot.armRight.matrix, armRInvBind);
        
        const forearmRInvBind = new THREE.Matrix4().copy(realBones[7].matrixWorld).invert();
        boneDict['Forearm_R'].matrix.multiplyMatrices(robot.forearmRight.matrix, forearmRInvBind);
        
        const legLInvBind = new THREE.Matrix4().copy(realBones[8].matrixWorld).invert();
        boneDict['Leg_L'].matrix.multiplyMatrices(robot.legLeft.matrix, legLInvBind);
        
        const shinLInvBind = new THREE.Matrix4().copy(realBones[9].matrixWorld).invert();
        boneDict['Shin_L'].matrix.multiplyMatrices(robot.shinLeft.matrix, shinLInvBind);
        
        const legRInvBind = new THREE.Matrix4().copy(realBones[10].matrixWorld).invert();
        boneDict['Leg_R'].matrix.multiplyMatrices(robot.legRight.matrix, legRInvBind);
        
        const shinRInvBind = new THREE.Matrix4().copy(realBones[11].matrixWorld).invert();
        boneDict['Shin_R'].matrix.multiplyMatrices(robot.shinRight.matrix, shinRInvBind);
        
        buildShaderBoneMatrix();
    }
    
}

init();
animate();
