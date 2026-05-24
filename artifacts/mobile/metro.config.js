const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Stub .wasm files on web — expo-sqlite uses WebAssembly which Metro cannot
// parse as JS. The DatabaseContext.web.tsx no-op stub handles this gracefully.
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web" && moduleName.endsWith(".wasm")) {
    return {
      type: "sourceFile",
      filePath: path.resolve(__dirname, "stubs/empty.js"),
    };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
