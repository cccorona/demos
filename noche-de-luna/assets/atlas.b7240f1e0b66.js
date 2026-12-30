// Sube el atlas del personaje a la textura vacía que reserva la app en Blood.
const url = document.querySelector('meta[name="atlas"]').content;
const W = 1920, H = 1792;
const img = new Image();
let pending = [];
const proto = WebGL2RenderingContext.prototype;
const texImage2D = proto.texImage2D;

function fill(gl, tex) {
  if (gl.isContextLost()) return;
  const prev = gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  texImage2D.call(gl, gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.bindTexture(gl.TEXTURE_2D, prev);
}

proto.texImage2D = function (...args) {
  texImage2D.apply(this, args);
  if (args[3] === W && args[4] === H && args[8] === null) {
    const tex = this.getParameter(this.TEXTURE_BINDING_2D);
    if (img.complete && img.naturalWidth) fill(this, tex);
    else pending.push([this, tex]);
  }
};
img.onload = () => {
  for (const [gl, tex] of pending) fill(gl, tex);
  pending = [];
  window.dispatchEvent(new Event("resize"));
};
img.src = url;
