
//returns the angle in radians between the x and y position and where the mouse is. 
function getMouseAngleRadians(x, y) {
    let xpos = mouseX - x;
    let ypos = mouseY - y;
    let angle = atan2(ypos, xpos);
    return angle;
}

//returns the x endpoint of a line given a starting point, line length, and the angle.
function getXEndpoint(start_x, length, angle) {
    let x = start_x + length * cos(angle);
    return x;
}

//returns the x and y endpoint of a line given a starting point, line length, and the angle.
function getYEndpoint(start_y, length, angle) {
    let y = start_y + length * sin(angle);
    return y;
}

//get distance between points
function getDistanceBetweenPoints(x1, y1, x2, y2) {
    let x = x1 - x2;
    let y = y1 - y2;
    dist = sqrt(x * x + y * y)
    return dist;
}
//get angle between points
function getAngleBetweenPoints(x1, y1, x2, y2) {
    let x = x2 - x1;
    let y = y2 - y1;
    let angle = atan2(y, x);
    return angle;
}

function getSlopeFromAngle(a) {
    let s = tan(a);
    return s;
}