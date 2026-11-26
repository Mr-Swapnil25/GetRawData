// The profiles describe real 3D cross-sections along the same shaft axis.
// Each row gives the axial position, radius, and optional hexagonal exterior.
const shaft = [
  [-97, 0],
  [-97, 15],
  [-94, 18],
  [-74, 18],
  [-72, 16],
  [-66, 16],
  [-64, 19],
  [-61, 19],
  [-59, 27],
  [-55, 30],
  [-24, 30],
  [-21, 28],
  [-18, 28],
  [-16, 30],
  [-10, 30],
  [-7, 26],
  [-7, 13],
  [44, 13],
  [47, 10],
  [47, 0],
];
const collar = [
  [-7, 15],
  [-7, 29, true],
  [-3, 33, true],
  [17, 33, true],
  [21, 29, true],
  [21, 15],
  [19, 14],
  [-5, 14],
  [-7, 15],
];
const sides = 24;
const tau = 2 * Math.PI;

function ring([x, radius, hexagonal], offset) {
  return Array.from({ length: sides }, (_, i) => {
    const angle = (i * tau) / sides;
    const halfFace = Math.PI / 6;
    const faceAngle = ((angle + halfFace) % (2 * halfFace)) - halfFace;
    const distance = hexagonal
      ? (radius * Math.cos(halfFace)) / Math.cos(faceAngle)
      : radius;
    return [x + offset, distance * Math.cos(angle), distance * Math.sin(angle)];
  });
}

export const initialView = { angle: -35, travel: 100 };

export function assemblyView(angle, travel) {
  const yaw = (angle * Math.PI) / 180;
  const pitch = 0.25;
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  const up = Math.cos(pitch),
    lift = Math.sin(pitch);
  const offset = (90 * travel) / 100;
  function project([x, y, z]) {
    const towards = x * sin + z * cos;
    return {
      x: 320 + (x * cos - z * sin) * 2.4,
      y: 150 - (y * up - towards * lift) * 2.4,
      depth: y * lift + towards * up,
    };
  }

  const faces = [];
  for (const [profile, position] of [
    [shaft, 0],
    [collar, offset],
  ]) {
    const rings = profile.map((row) => ring(row, position));
    for (let level = 1; level < rings.length; level++) {
      for (let i = 0; i < sides; i++) {
        const next = (i + 1) % sides;
        const points = [
          rings[level - 1][i],
          rings[level - 1][next],
          rings[level][next],
          rings[level][i],
        ].map(project);
        let twiceArea = 0;
        for (let j = 0; j < 4; j++) {
          const a = points[j],
            b = points[(j + 1) % 4];
          twiceArea += a.x * b.y - a.y * b.x;
        }
        if (twiceArea > -0.05) continue;
        const dx = profile[level][0] - profile[level - 1][0];
        const dr = profile[level][1] - profile[level - 1][1];
        const sector = ((i + 0.5) * tau) / sides;
        const normalAngle = profile[level][2]
          ? Math.round(sector / (tau / 6)) * (tau / 6)
          : sector;
        const illumination =
          (0.36 * dr +
            dx *
              (0.85 * Math.cos(normalAngle) + 0.38 * Math.sin(normalAngle))) /
          Math.hypot(dx, dr);
        const tone = 28 - 18 * illumination;
        const vertices = points.map(
          (p) => p.x.toFixed(1) + "," + p.y.toFixed(1),
        );
        const path = "M" + vertices.join("L") + "Z";
        const angularEdge = profile[level][2] ? i % 4 === 2 : i % 6 === 0;
        const edges =
          "M" +
          vertices[0] +
          "L" +
          vertices[1] +
          "M" +
          vertices[2] +
          "L" +
          vertices[3] +
          (angularEdge ? "M" + vertices[3] + "L" + vertices[0] : "");
        faces.push({
          path,
          edges,
          tone: Math.round(tone),
          depth: points.reduce((sum, p) => sum + p.depth, 0) / 4,
        });
      }
    }
  }
  faces.sort((a, b) => a.depth - b.depth);
  return {
    faces,
    shaft: project([-43, 18, 0]),
    collar: project([7 + offset, -23, 0]),
  };
}

// Geometry, labels and palette are generated entirely from bounded numeric controls.
export function modelMarkup(angle, travel) {
  const view = assemblyView(angle, travel);
  const faces = view.faces
    .map(({ path, edges, tone }) => {
      const fill = "hsl(170, 15%, " + (99 - tone * 0.63) + "%)";
      return (
        '<path d="' +
        path +
        '" fill="' +
        fill +
        '" stroke="' +
        fill +
        '" stroke-width=".65"/>' +
        '<path d="' +
        edges +
        '" fill="none" stroke="#335d56" stroke-width=".7"/>'
      );
    })
    .join("");
  const leader = (point, label, direction) => {
    const x = Math.max(76, Math.min(540, point.x + direction * 34));
    const y = direction < 0 ? 38 : 272;
    const end = x + direction * 39;
    return (
      '<path d="M' +
      point.x.toFixed(1) +
      " " +
      point.y.toFixed(1) +
      " L" +
      x.toFixed(1) +
      " " +
      y +
      " H" +
      end.toFixed(1) +
      '" fill="none" stroke="#775d3d" stroke-width="1"/>' +
      '<text x="' +
      end.toFixed(1) +
      '" y="' +
      (y - 6) +
      '" text-anchor="' +
      (direction < 0 ? "start" : "end") +
      '" fill="#56452f" font-family="monospace" font-size="15">' +
      label +
      "</text>"
    );
  };
  return (
    '<g stroke="#235450" stroke-width=".66" stroke-linejoin="round">' +
    faces +
    "</g>" +
    leader(view.shaft, "Shaft", -1) +
    leader(view.collar, "Collar", 1)
  );
}
