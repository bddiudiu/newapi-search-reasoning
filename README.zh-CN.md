---
locale: zh-CN
---
# 联网搜索与思考强度

同一条 Responses 请求可以在多条 New API 渠道之间重试。比如 Flash 请求从火山切到 DeepSeek 官方时，插件会按实际选中的上游切换搜索工具。默认保留客户端手动选择的思考强度。

## 渠道设置

1. 沿用现有的 DeepSeek、阿里云百炼或火山方舟渠道。使用厂商签发的 API Key 和 New API 提供的默认 API 地址。有地域限制时，填写账号所属地域的地址。这个请求处理插件无需单独的渠道、密钥、服务地址或外部服务。
2. 在目标分组开放模型。要复现下方示例，可以在 DeepSeek 渠道对外提供 `deepseek-v4.1-flash`，映射至 `deepseek-flash`。其他渠道保留各自的模型映射，如火山方舟接入点 ID。
3. 安装插件，在「请求处理」中新建并启用实例。建议先指定测试分组和客户端使用的模型名称。也可以确认插件声明的范围，覆盖各分组下类型编号为 17、43、45 的渠道。具体的渠道 ID 单独配置。
4. 目标线路应关闭请求体透传。渠道自身的参数覆盖会在插件之后执行，请检查是否有冲突。避免在同一请求上叠加多条搜索改写或默认推理规则。

建议先使用默认设置。在编辑器中选择 DeepSeek 渠道，用上游名 `deepseek-flash` 试运行 Flash 样例。未保存的单实例试运行直接使用输入的模型名。要验证完整的别名映射，请通过网关发送使用对外模型名的真实请求。

## 支持的请求

插件仅处理格式为 `openai_responses` 的 `POST /v1/responses`。每次尝试渠道时重新匹配，支持流式及非流式请求。插件不注册任务接口，不更改选路，也不修改 `GET /v1/models`。

| New API 渠道类型 | 可识别的模型 | 搜索工具 | 预设思考档位 |
| --- | --- | --- | --- |
| DeepSeek（43） | `deepseek-flash`、`deepseek-v4-flash` | `deepseek_web_search` | none、low、high、max |
| DeepSeek（43） | `deepseek-v4-pro` | `web_search` | none、low、high、max |
| 阿里（17） | `qwen3.8-flash`、`qwen3.8-max` | `web_search` | none、low、medium、xhigh |
| 阿里（17） | `qwen4-max` | `web_search` | none、low、high、xhigh |
| 阿里（17） | `deepseek-v4.1-flash`、`deepseek-v4.1-flash-1214` | `web_search` | none、low、high、max |
| 火山（45） | `doubao-seed`、`doubao-seed-2-1-pro-260915` | `web_search` | none、low、medium、high |
| 火山（45） | `glm`、`glm-5-2-260617` | `web_search` | none、high、max |
| 火山（45） | `glm-5.3-flash`、`glm-5-3-flash-260828` | `web_search` | low、high、max |
| 火山（45） | `deepseek-v4-flash`、`deepseek-v4.1-flash`、`deepseek-v4-1-flash-261214`、`deepseek-v4-pro`、`deepseek-v4-pro-ga-260813` | `web_search` | none、low、high、max |

优先匹配映射后的上游名称。火山接入点以 `ep-` 开头时，插件会去掉客户端模型名末尾的 New API 修饰符，再按表中名称识别。如果本地别名指向不同模型，请为接入点单独配置规则。未知线路原样通过。表中列出的是插件预设，供应商还可能接受其他兼容值。

## 请求示例

把示例地址和令牌替换为你的网关地址及 New API 令牌。模型名称使用前面配置的对外别名。

```bash
curl https://gateway.example.com/v1/responses \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek-v4.1-flash",
    "input": "请联网查找 Python 3.14.2 的发布日期，并引用 python.org 官方发布页。",
    "tools": [{"type": "web_search"}],
    "reasoning": {"effort": "low"},
    "store": false,
    "stream": true
  }'
```

请求走官方 Flash 时，发给上游的工具类型变为 `deepseek_web_search`。走适配的火山或阿里渠道时保持 `web_search`。客户端仍然接收 Responses 事件。模型可能自行决定不搜索，请通过已完成的 `web_search_call` 或厂商返回的搜索次数确认。实际搜索后也可能没有结构化来源。

## 实例配置

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `adaptSearch` | `true` | 双向转换单个不带附加参数的搜索工具。不声明工具即可关闭联网。 |
| `defaultEffort` | 空 | 沿用上游默认值。管理员可以为未手选档位的请求指定受支持的默认档位。 |
| `longTextChars` | `0` | 默认停用长文本规则。设为正数后，New API 统计的文本总长度达到该值时触发。 |
| `longTextEffort` | `high` | 达到阈值时优先使用该档位。若线路不支持，则尝试已配置且受支持的默认档位。 |
| `unsupportedEffort` | `keep` | 手选档位不受支持时原样传递。可选择 `reject` 拒绝，或 `lower` 降到最近的较弱非关闭档位并在日志中提示。 |
| `routes` | 空列表 | 按渠道类型与上游模型全名覆盖预设，可进一步限定为单个渠道 ID。 |

手选档位优先于自动默认值，包含 `none` 和模型名中的思考强度修饰符。`lower` 使用的顺序为 minimal、low、medium、high、xhigh、max。若没有更弱的非关闭档位，或无法识别传入值，就会拒绝请求。降档不会把关闭改成开启，也不会为降低强度而关闭思考。插件拒绝后，网关不会为本次请求换渠道重试。

### 模型规则示例

下例只为一个火山接入点设置规则。将 `ep-example` 换成映射后的实际接入点 ID，按以下内容填写实例的模型规则表单。

```json
[
  {
    "channelType": 45,
    "upstreamModel": "ep-example",
    "searchTool": "web_search",
    "efforts": ["none", "low", "high", "max"],
    "defaultEffort": "low"
  }
]
```

指定 `channelId` 的规则优先于仅指定渠道类型的规则。每条规则完整替换对应预设。`searchTool` 可选 `web_search`、`deepseek_web_search`、`keep` 或 `reject`。`efforts` 为空数组时不处理思考档位。省略 `defaultEffort` 时继承实例默认档位，设为空字符串时短请求跟随上游默认设置。其他渠道类型需要手动指定实例范围。

## 兼容性与计费

- 只转换顶层工具类型，名为 `web_search` 的函数仍然是函数。插件不会自行添加搜索工具，并保留 `tool_choice: "none"`。
- 建议声明一个不带附加参数的搜索工具，并允许模型自动选择。重复声明、工具冲突、无法安全转换的搜索选项可能返回 HTTP 400。插件会保留域名过滤和地域限制。DeepSeek 原生搜索会将 `tool_choice` 的 `required` 视为 `auto`，因此插件在遇到 `required` 时会拒绝转为原生搜索。上游限制见 [DeepSeek 联网工具文档](https://api-docs.deepseek.com/zh-cn/guides/web_tools/)。
- 插件没有新增用量字段或单独定价。请沿用已有模型价格及适用的搜索、页面读取计费配置。网关处理厂商返回的用量和工具调用。提高思考强度或增加搜索可能影响消耗。
- 插件不发出网络请求，不保存提示词，不读取密钥，不改写响应。需要撤回时停用相应的请求处理实例。

## 本地检查

在插件目录使用 New API v1.0.0-rc.53 执行以下命令。

```sh
new-api plugin lint plugin.js
new-api plugin test plugin.js --fixture fixture.json
```

测试用例只验证钩子返回值，不请求真实模型。模型可用性、实际搜索和计费需要通过网关验证。
