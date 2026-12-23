# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), phiên bản theo [SemVer](https://semver.org/lang/vi/).

## [1.1.0-beta.1] - 2026-12-23

Bản beta đầu tiên phát hành bằng npm trusted publishing (OIDC). Cài bằng dist-tag `beta`; `latest` vẫn là 1.0.1.

### Added
- Kênh beta: tag `v*-beta.*` hoặc chạy tay workflow với `beta=true` sẽ publish với `--tag beta`.
- Kiểm tra PR: lint, unit test, `type:check` (S5-E1-T2).
- Tài liệu API sinh bằng TypeDoc.

### Changed
- `npm-publish.yml`: nâng npm lên ≥ 11.5.1 và bỏ `NODE_AUTH_TOKEN`/`NPM_TOKEN`; xác thực bằng OIDC, giữ `--provenance`.

## [1.0.1]

- Bản phát hành đầu tiên của `@vnmapplugin/maps` trên npm.
