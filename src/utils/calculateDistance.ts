interface Coordinates {
  latitude: number;
  longitude: number;
}

export function calculateDistance(
  pointA: Coordinates,
  pointB: Coordinates,
): number {
  const earthRadiusKm = 6371;

  const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(pointB.latitude - pointA.latitude);

  const longitudeDifference = toRadians(pointB.longitude - pointA.longitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(pointA.latitude)) *
      Math.cos(toRadians(pointB.latitude)) *
      Math.sin(longitudeDifference / 2) ** 2;

  const centralAngle = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Number((earthRadiusKm * centralAngle).toFixed(2));
}
