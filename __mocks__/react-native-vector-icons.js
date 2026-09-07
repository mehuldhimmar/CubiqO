const React = require('react');
const { Text } = require('react-native');

const createIconSet = Component => {
  function MockIcon({ name, size, color, ...rest }) {
    return React.createElement(Text, { style: { fontSize: size, color } }, name);
  }
  MockIcon.Component = Component;
  return MockIcon;
};

const MockIconSet = props => React.createElement(Text, props, props.name);

module.exports = MockIconSet;
module.exports.default = MockIconSet;
module.exports.createIconSet = createIconSet;
module.exports.createIconSetFromFontello = createIconSet;
module.exports.createIconSetFromIcoMoon = createIconSet;
module.exports.__esModule = true;