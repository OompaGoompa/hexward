/* Allow pre-15.4 WebKit to use the same game files. */
(() => {
  if (!Object.hasOwn) Object.defineProperty(Object, 'hasOwn', {
    value: (obj, prop) => Object.prototype.hasOwnProperty.call(obj, prop),
    configurable: true, writable: true
  });
  if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', {
    value: function (position) {
      const i = Math.trunc(Number(position)) || 0;
      return i < -this.length || i >= this.length ? undefined : this[i < 0 ? this.length + i : i];
    }, configurable: true, writable: true
  });
  const port = window.webkit?.messageHandlers?.shareExercise;
  if (!port) return;
  window.hexwardShare = (file, blob) => {
    const reader = new FileReader();
    reader.onload = () => port.postMessage({file, data:reader.result.split(',')[1]});
    reader.readAsDataURL(blob);
  };
})();
