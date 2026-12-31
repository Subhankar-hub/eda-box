# eda-box images

`Dockerfile` adds GTKWave to an upstream flow image. The upstream LibreLane and OpenLane 2 images
are Nix based and have no GTKWave. The build takes GTKWave 3.3.x from a pinned nixpkgs release
(`NIXPKGS`, default `github:NixOS/nixpkgs/nixos-24.05`) and links it into `/usr/local/bin`.

```
docker build --build-arg BASE=ghcr.io/librelane/librelane:3.1.1 -t eda-box:librelane-3.1.1 docker/
docker run --rm eda-box:librelane-3.1.1 sh -c 'readlink -f "$(command -v gtkwave)"'
```

`gtkwave --version` needs a display, so check the binary instead of running it headless.

`.github/workflows/images.yml` builds and pushes `ghcr.io/<owner>/eda-box:<flow>-<tag>` for amd64
and arm64 on release tags and manual runs. Keep its matrix in sync with `IMG_LIST` in
`lib/config.sh`.
