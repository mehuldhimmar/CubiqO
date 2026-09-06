class Sound {
  static setCategory = jest.fn();
  constructor(_filename, _basePathOrCallback, _callback) {}
  play(callback) { callback?.(); }
  stop() {}
  setVolume(_v) {}
  getDuration() { return 0; }
  getCurrentTime(cb) { cb?.(0); }
}

module.exports = Sound;
module.exports.__esModule = true;
module.exports.default = Sound;