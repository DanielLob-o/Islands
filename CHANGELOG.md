# Changelog

All notable changes to Islands. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the version numbers follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Fixed

- Unreadable popup panels of third-party plugins on light themes. `bar.foreground` now gives plugins the theme's popup text color, as built-in panels already get. `bar.barForeground` is still the text color for the island.

## [1.1.2] - 2026-12-27

### Fixed

- Islands works with the bar API of Omarchy 4.6.2 and Omarchy's development branch. `closePopouts()` closes every open widget panel when Omarchy closes all windows (`omarchy-shell shell hideAll`). `canSummonBarWidget()` tells the shell which panels it can open.
- A panel hotkey with no panel open opens a widget that is on screen, before a hidden copy on the focused monitor, as on Omarchy's bar.

## [1.1.1] - 2026-12-27

### Fixed

- The indicators widget shows its inactive indicators again when the pointer is over it ([#6](https://github.com/DanielLob-o/Islands/issues/6)). Islands placed widgets in a `Row`, and a `Row` gives no hover to a widget of zero width. While no indicator is active, the indicators widget has zero width. Islands now places widgets in a `RowLayout` or `ColumnLayout`, as Omarchy's bar does.
- Widgets now get `fixedEdge` and `inTraySection`, as on Omarchy's bar. The indicators and the tray use `fixedEdge` to open toward the correct side in each section.

## [1.1.0] - 2026-12-05

### Added

- Checks: `python3 test/run.py` runs unit tests and lint checks, and GitHub Actions runs them on every push and pull request. CI also checks Islands against the oldest supported Omarchy release and against Omarchy's development branch, and reports when Omarchy's own bar changes. See [docs/testing.md](docs/testing.md).
- The `centerBegin` and `centerEnd` bar sections, drawn on the center island.
- The `tray` section, drawn inside the tray's drawer.
- An `auto` island color that follows the Omarchy theme.
- Documentation of widgets that do not work under a third-party bar.

### Changed

- Islands reads the bar's `background` setting (`opaque`, `glassy`, or `none`), as Omarchy 4.5 and later save it. A config with no `background` and no `transparent` is clear, as in Omarchy 4.6. A double-click on empty center space writes `background`. A `glassy` bar shows opaque islands.
- On a clear bar, the text color is checked against the wallpaper behind each widget, as on the stock bar in Omarchy 4.6. It is checked again when widgets move.
- Animations follow `omarchy toggle animations`, and the bar colors change with Omarchy's ease-out curve.
- The center peek opens only over the center island.

### Fixed

- Islands loads on Omarchy 4.6, which removed `ScreenMoveRemap` and the center peek properties of the plugin bar API.
- The background of a collapsed tray island.
- Bar tooltips at fractional scales: they stay hidden until the popup scale matches the bar, and their border stays inside the surface.
- Unreadable popup panels on light themes.
- A click on a widget beside a collapsed tray drawer no longer opens a widget from the `tray` section. A click target now counts only where a clipping or hidden parent does not cut it off.
- A clear bar stayed opaque on a busy wallpaper in Omarchy 4.6. Islands did not accept the `mist` answer of `omarchy-bar-text-color`, and now uses the theme text color for it.
- A restart of Omarchy 4.6 keeps its cover up until Islands is drawn (`drawn`), and `omarchy-shell shell debugBarWidgetSpans` works with Islands (`widgetSpans`).
- Plugin widgets get `bar.barHidden` and `bar.sessionLocked` on Omarchy 4.6.
- `Bar.qml` passes `qmllint` with the shell's own `.qmllint.ini`.
- Theme colors on Qt 6.12: `Bar.qml` imports `qs.Commons as Commons` and reads `Commons.Color`, because the `Color` singleton of QtQuick 6.12 can hide the `Color` of the shell.

## [1.0.0] - 2026-09-29

### Added

- First release: the Omarchy bar split into floating islands for the left, center, and right sections.

[Unreleased]: https://github.com/DanielLob-o/Islands/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/DanielLob-o/Islands/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/DanielLob-o/Islands/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/DanielLob-o/Islands/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/DanielLob-o/Islands/releases/tag/v1.0.0
