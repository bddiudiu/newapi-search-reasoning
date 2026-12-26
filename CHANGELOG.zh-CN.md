---
changelogVersion: 1
plugin: "bddiudiu_search-reasoning"
version: "1.0.0"
locale: zh-CN
---
# Changelog

## [1.0.0]

### Added

- 每次尝试 Responses 请求时，按实际选中的 DeepSeek、阿里或火山模型转换已有的联网搜索工具。
- 保留函数工具，拒绝相互冲突的搜索声明以及会丢失搜索限制的转换。
- 支持按需设置默认和长文本思考档位，保留客户端选择的受支持档位，包括 `none`。
- 手选档位不受支持时，可选择原样传递、拒绝请求或降档并记录提示。
- 可按渠道类型、映射后的模型名和可选的渠道 ID 覆盖模型预设。
