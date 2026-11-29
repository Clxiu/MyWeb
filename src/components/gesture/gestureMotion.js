const WINDOW_MS = 550;
const MIN_DISTANCE = 0.18;

export function readSwipe(points) {
    if (points.length < 3) return null;
    const latest = points[points.length - 1];
    const first = points.find(point => latest.time - point.time <= WINDOW_MS);
    const elapsed = latest.time - first.time;
    const horizontal = latest.x - first.x;
    const vertical = Math.abs(latest.y - first.y);
    if (elapsed < 120 || Math.abs(horizontal) < MIN_DISTANCE || vertical > Math.abs(horizontal) * 0.55) {
        return null;
    }
    return horizontal > 0 ? "Swipe right" : "Swipe left";
}

export function palmCenter(landmarks, time) {
    const palm = [0, 5, 9, 13, 17].map(index => landmarks[index]);
    return {
        x: 1 - palm.reduce((sum, point) => sum + point.x, 0) / palm.length,
        y: palm.reduce((sum, point) => sum + point.y, 0) / palm.length,
        time,
    };
}
