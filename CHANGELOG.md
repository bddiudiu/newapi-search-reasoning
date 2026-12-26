---
changelogVersion: 1
plugin: "bddiudiu_search-reasoning"
version: "1.0.0"
locale: en
translations:
  zh-CN: CHANGELOG.zh-CN.md
---
# Changelog

## [1.0.0]

### Added

- Translate the existing web search tool on each Responses attempt for supported DeepSeek, Alibaba and Volcengine models.
- Preserve function tools and reject conflicting search declarations or translations that would lose search restrictions.
- Set optional default and long-text reasoning levels while keeping supported client choices, including `none`.
- Choose whether an unsupported effort passes through, is rejected or is lowered with a log notice.
- Override model presets by channel type, mapped model name and optional channel ID.
