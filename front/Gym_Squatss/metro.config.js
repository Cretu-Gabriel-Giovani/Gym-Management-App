const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Această setare previne încercarea de a crea shim-uri pentru modulele interne Node
config.resolver.unstable_enablePackageExports = false;

module.exports = config;