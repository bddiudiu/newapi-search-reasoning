---
locale: en
translations:
  zh-CN: README.zh-CN.md
---
# Web Search and Reasoning

Keep one Responses request compatible with several New API channels. When a Flash request moves from Volcengine to DeepSeek, the plugin switches the search tool to the one understood by the selected upstream. It leaves explicit reasoning levels unchanged by default.

## Set up a channel

1. Keep your existing DeepSeek, Alibaba Cloud Model Studio or Volcengine Ark channel. Use that provider's API key and the default API address offered by New API, or the regional address required by your account. This request processing plugin needs no separate channel, key, base URL or external service.
2. Enable the model for the relevant group. For the example below, expose `deepseek-v4.1-flash` on your DeepSeek channel and map it to `deepseek-flash`. Keep each other channel's own mapping, such as an Ark endpoint ID.
3. Install the plugin, then add and enable an instance under **Request processing**. For a pilot, select a group and the client model names you want to cover. Alternatively, confirm the plugin scope to cover channel types 17, 43 and 45 across groups. Individual channel IDs are configured separately.
4. Turn off request body pass-through for the target routes and check for conflicting channel parameter overrides. A channel override runs after this plugin. Avoid applying a second search rewrite or a second default effort rule to the same requests.

Start with the default settings. In the editor, select a DeepSeek channel and try the Flash sample with the upstream name `deepseek-flash`. The unsaved instance preview uses the supplied model directly. Use a real request with your public alias to verify the full mapping.

## Supported requests

The hooks process `POST /v1/responses` in the `openai_responses` format. They run for each channel attempt, including retries, and support streaming and non-streaming requests. The plugin does not register a task endpoint, change channel selection or modify `GET /v1/models`.

| New API channel type | Recognized model | Search tool | Effort presets |
| --- | --- | --- | --- |
| DeepSeek (43) | `deepseek-flash`, `deepseek-v4-flash` | `deepseek_web_search` | none, low, high, max |
| DeepSeek (43) | `deepseek-v4-pro` | `web_search` | none, low, high, max |
| Alibaba (17) | `qwen3.8-flash`, `qwen3.8-max` | `web_search` | none, low, medium, xhigh |
| Alibaba (17) | `qwen4-max` | `web_search` | none, low, high, xhigh |
| Alibaba (17) | `deepseek-v4.1-flash`, `deepseek-v4.1-flash-1214` | `web_search` | none, low, high, max |
| Volcengine (45) | `doubao-seed`, `doubao-seed-2-1-pro-260915` | `web_search` | none, low, medium, high |
| Volcengine (45) | `glm`, `glm-5-2-260617` | `web_search` | none, high, max |
| Volcengine (45) | `glm-5.3-flash`, `glm-5-3-flash-260828` | `web_search` | low, high, max |
| Volcengine (45) | `deepseek-v4-flash`, `deepseek-v4.1-flash`, `deepseek-v4-1-flash-261214`, `deepseek-v4-pro`, `deepseek-v4-pro-ga-260813` | `web_search` | none, low, high, max |

Presets use the mapped upstream name. For an Ark target beginning with `ep-`, the plugin checks the client model in the table, ignoring its trailing New API modifiers. If that alias points to a different model, set an explicit endpoint rule. Unrecognized routes pass through unchanged. The presets describe how this plugin handles the listed routes. A provider may also accept compatibility aliases.

## Send a request

Replace the example host and token with your gateway URL and a New API token. The model in this example is the public alias configured above.

```bash
curl https://gateway.example.com/v1/responses \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{
    "model": "deepseek-v4.1-flash",
    "input": "Search python.org for the release date of Python 3.14.2. Cite the release page.",
    "tools": [{"type": "web_search"}],
    "reasoning": {"effort": "low"},
    "store": false,
    "stream": true
  }'
```

On the official Flash channel the outgoing tool type becomes `deepseek_web_search`. On matching Ark and Alibaba channels it stays `web_search`. The client still receives Responses events. Check the completed `web_search_call` items or the provider's search count to confirm execution. The model may choose not to search, and a completed search may have no structured sources.

## Instance settings

| Setting | Default | Behavior |
| --- | --- | --- |
| `adaptSearch` | `true` | Translate one bare search tool in either direction. Omit the tool to keep search off. |
| `defaultEffort` | Empty | Leave the model default in place. An administrator may set a supported level for requests without a client choice. |
| `longTextChars` | `0` | Disable the long-text rule. A positive value sets an inclusive threshold on the total text length reported by New API. |
| `longTextEffort` | `high` | At the threshold, use this level when supported. Otherwise use the configured default if supported. |
| `unsupportedEffort` | `keep` | Pass through an unsupported explicit level. Choose `reject` to stop it or `lower` to use the nearest weaker positive level and log a notice. |
| `routes` | Empty list | Override presets by channel type and exact upstream model, optionally narrowed to one channel ID. |

Explicit choices, including `none` and model effort modifiers, take precedence over automatic defaults. The `lower` order is minimal, low, medium, high, xhigh, max. If no weaker positive level exists, or the requested level is unknown, `lower` rejects the request. It never enables disabled thinking or switches thinking off to reduce effort. A rejection stops that request without retrying another channel.

### Example model rule

This example changes only one Ark endpoint. Replace `ep-example` with its mapped identifier. Use these values in the instance’s model rules form.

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

A matching `channelId` wins over a type-wide rule. Each rule replaces its preset. Use `searchTool` values `web_search`, `deepseek_web_search`, `keep` or `reject`. An empty `efforts` array leaves reasoning alone. Omit `defaultEffort` to inherit the instance default. Set it to an empty string to keep the upstream default for short requests. Select a manual instance scope for channel types outside the built-in scope.

## Compatibility and billing

- Only top-level tool types are translated. A function named `web_search` remains a function. The plugin never inserts a search tool. It leaves `tool_choice: "none"` alone.
- Send one bare search tool with automatic tool selection. Duplicate declarations, unsupported tool combinations, or options that cannot be carried over safely can result in HTTP 400. The plugin does not strip domain filters or location restrictions. It rejects conversion to DeepSeek native search when `tool_choice` is `required`, since that upstream treats it as `auto`. Check [DeepSeek web tools](https://api-docs.deepseek.com/guides/web_tools/) for upstream limitations.
- The plugin declares no usage fields and sets no prices. Keep the existing model rates and any applicable search and page-fetch pricing in New API. The gateway processes the provider's usage and tool calls. Higher efforts and additional searches can change usage.
- The plugin does not send network requests, store prompts, access credentials, or rewrite responses. To roll back, disable the request processing instance.

## Local checks

Run these commands with New API v1.0.0-rc.53 from the plugin directory.

```sh
new-api plugin lint plugin.js
new-api plugin test plugin.js --fixture fixture.json
```

The fixture checks hook results without contacting a model. Model status, actual tool execution and billing require a gateway test.
