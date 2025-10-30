varying vec3 interpolatedNormal;

attribute vec4 skinIndex;
attribute vec4 skinWeight;

uniform mat4 bones[12];

void main() {
    vec4 skinnedPosition = vec4(0.0);
    vec3 skinnedNormal = vec3(0.0);
    
    for (int i = 0; i < 4; i++) {
        int boneIndex = int(skinIndex[i]);
        float weight = skinWeight[i];
        
        if (weight > 0.0) {
            skinnedPosition += weight * (bones[boneIndex] * vec4(position, 1.0));
            
            skinnedNormal += weight * (mat3(bones[boneIndex]) * normal);
        }
    }
    
    interpolatedNormal = normalize(normalMatrix * skinnedNormal);
    
    gl_Position = projectionMatrix * modelViewMatrix * skinnedPosition;
}