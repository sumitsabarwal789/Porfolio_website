/**
 * `count` points spread evenly over a sphere (golden-angle spiral), as a flat
 * [x, y, z, x, y, z, …] array ready for a three.js BufferAttribute.
 */
export function fibonacciSphere(count: number, radius: number): Float32Array {
  const points = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    points[i * 3] = Math.cos(theta) * ring * radius;
    points[i * 3 + 1] = y * radius;
    points[i * 3 + 2] = Math.sin(theta) * ring * radius;
  }
  return points;
}
