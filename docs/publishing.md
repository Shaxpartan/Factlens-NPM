# Publishing

FactLens is published as [factlens on npm](https://www.npmjs.com/package/factlens).

Release checklist:

1. Confirm the intended version is not already published with `npm view factlens@<version> version`.
2. Synchronize the package and lockfile versions, SDK version header, CLI version, README and changelog.
3. Run `npm ci` and `npm run check`.
4. Create the npm-ready tarball with `npm pack`; review its contents and test installation from that tarball.
5. Commit the verified source to GitHub.

The existing manual GitHub release workflow uses the protected `npm` environment, npm trusted publishing, OIDC and provenance. Run it only when ready to publish. Alternatively, an authorized npm maintainer can publish the verified tarball from a machine with npm authentication, using `npm publish ./factlens-6.10.0.tgz --access public --provenance=false` if local provenance is unavailable.

Never commit npm credentials. Creating a tarball or pushing source is not an npm publication.
