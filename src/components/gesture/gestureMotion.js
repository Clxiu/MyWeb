export function readMotion(points) {
    if (points.length < 3) return null;
    const last = points[points.length - 1];
    const first = points.find(point => last.time - point.time <= 550);
    if (last.time - first.time < 120) return null;
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const spread = last.span - first.span;
    if (Math.hypot(dx, dy) < .12 && Math.abs(spread) >= .45) {
        return spread > 0 ? "Zoom in" : "Zoom out";
    }
    if (Math.abs(dx) >= .18 && Math.abs(dy) <= .55 * Math.abs(dx)) {
        return dx > 0 ? "Swipe right" : "Swipe left";
    }
    if (Math.abs(dy) >= .18 && Math.abs(dx) <= .55 * Math.abs(dy)) {
        return dy > 0 ? "Swipe down" : "Swipe up";
    }
    return null;
}

export function palmCenter(landmarks, time, aspect) {
    const palm = [0, 5, 9, 13, 17].map(index => landmarks[index]);
    // Normalize fingertip separation by palm length to account for camera distance.
    const distance = (a, b) => Math.hypot((landmarks[a].x - landmarks[b].x) * aspect,
        landmarks[a].y - landmarks[b].y);
    return {
        x: 1 - palm.reduce((sum, point) => sum + point.x, 0) / palm.length,
        y: palm.reduce((sum, point) => sum + point.y, 0) / palm.length,
        span: distance(4, 8) / Math.max(.04, distance(0, 9)),
        time,
    };
}
