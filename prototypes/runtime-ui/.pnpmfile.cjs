// @a2ui/react lists Zod 3 as both a dependency and a peer. The peer would
// resolve to the Zod 4 that the MCP packages need, so keep only the dependency.
module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.name === '@a2ui/react') delete pkg.peerDependencies.zod;
      return pkg;
    },
  },
};
