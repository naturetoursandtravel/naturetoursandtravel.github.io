// The parts of three.js the site uses, exposed as window.THREE (classic script, works from file://)
import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Group, Mesh, InstancedMesh, Points, LineSegments, Line,
  BufferGeometry, BufferAttribute, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  PlaneGeometry, SphereGeometry, CircleGeometry, TubeGeometry, CatmullRomCurve3,
  ShaderMaterial, MeshBasicMaterial, LineBasicMaterial, PointsMaterial,
  DataTexture, CanvasTexture, Texture,
  Color, Vector2, Vector3, Vector4, Matrix4, Quaternion, Euler, Spherical, MathUtils, Raycaster, Box3, Sphere, Clock,
  AdditiveBlending, NormalBlending, DoubleSide, FrontSide, BackSide,
  LinearFilter, NearestFilter, ClampToEdgeWrapping, RepeatWrapping,
  RedFormat, RGFormat, RGBAFormat, FloatType, HalfFloatType, UnsignedByteType,
  SRGBColorSpace, LinearSRGBColorSpace, NoToneMapping, REVISION
} from 'three';

window.THREE = {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Group, Mesh, InstancedMesh, Points, LineSegments, Line,
  BufferGeometry, BufferAttribute, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  PlaneGeometry, SphereGeometry, CircleGeometry, TubeGeometry, CatmullRomCurve3,
  ShaderMaterial, MeshBasicMaterial, LineBasicMaterial, PointsMaterial,
  DataTexture, CanvasTexture, Texture,
  Color, Vector2, Vector3, Vector4, Matrix4, Quaternion, Euler, Spherical, MathUtils, Raycaster, Box3, Sphere, Clock,
  AdditiveBlending, NormalBlending, DoubleSide, FrontSide, BackSide,
  LinearFilter, NearestFilter, ClampToEdgeWrapping, RepeatWrapping,
  RedFormat, RGFormat, RGBAFormat, FloatType, HalfFloatType, UnsignedByteType,
  SRGBColorSpace, LinearSRGBColorSpace, NoToneMapping, REVISION
};
