export const meta = {
  apiVersion: 1,
  key: "bddiudiu_search-reasoning",
  version: "1.0.0",
  author: { name: "bddiudiu", url: "https://github.com/bddiudiu" },
  name: { en: "Web Search and Reasoning", zh: "联网搜索与思考强度" },
  description: {
    en: "Adapt Responses search tools and reasoning effort to each upstream model",
    zh: "按实际渠道和上游模型适配联网搜索工具与思考强度"
  },
  icon: "text:SR",
  scope: { channelTypes: [17, 43, 45] },
  configSchema: {
    type: "object",
    properties: {
      adaptSearch: {
        type: "boolean",
        title: { en: "Adapt web search tools", zh: "自动适配联网工具" },
        description: {
          en: "Only translate search tools already requested by the client",
          zh: "仅转换客户端已声明的搜索工具，关闭联网时不添加工具"
        },
        default: true
      },
      defaultEffort: {
        type: "string",
        title: { en: "Default effort", zh: "默认思考强度" },
        description: {
          en: "Apply only when the client has no preference and the route supports it",
          zh: "仅在客户端未指定且当前线路支持时生效"
        },
        enum: ["", "none", "minimal", "low", "medium", "high", "xhigh", "max"],
        enumTitles: [
          { en: "Follow upstream", zh: "跟随上游" }, { en: "Off", zh: "关闭" },
          { en: "Minimal", zh: "极低" }, { en: "Low", zh: "低" },
          { en: "Medium", zh: "中" }, { en: "High", zh: "高" },
          { en: "Extra high", zh: "极高" }, { en: "Maximum", zh: "最高" }
        ],
        default: ""
      },
      longTextChars: {
        type: "integer",
        title: { en: "Long request threshold", zh: "长文本阈值" },
        description: {
          en: "Use the total text length reported by New API, with zero disabling the rule",
          zh: "按 New API 统计的文本总长度判断，设为 0 时关闭该规则"
        },
        minimum: 0, maximum: 10000000, unit: "character", default: 0
      },
      longTextEffort: {
        type: "string",
        title: { en: "Effort for long requests", zh: "长文本思考强度" },
        description: {
          en: "Use the default policy if this level is unavailable",
          zh: "当前线路不支持时沿用默认策略"
        },
        enum: ["low", "medium", "high", "xhigh", "max"], default: "high",
        enumTitles: [
          { en: "Low", zh: "低" }, { en: "Medium", zh: "中" }, { en: "High", zh: "高" },
          { en: "Extra high", zh: "极高" }, { en: "Maximum", zh: "最高" }
        ]
      },
      unsupportedEffort: {
        type: "string",
        title: { en: "Unsupported explicit effort", zh: "手选档位不受支持时" },
        description: {
          en: "Lower only to a weaker positive level, or reject if none exists",
          zh: "降档只选较弱的非关闭档位，没有合适档位时拒绝请求"
        },
        enum: ["keep", "lower", "reject"], default: "keep",
        enumTitles: [
          { en: "Pass through", zh: "原样传递" },
          { en: "Lower with a log notice", zh: "降档并记录提示" },
          { en: "Reject", zh: "拒绝请求" }
        ]
      },
      routes: {
        type: "array",
        title: { en: "Model rules", zh: "模型规则" },
        description: {
          en: "Exact upstream names override presets. A channel ID takes priority over a type alone",
          zh: "按映射后的模型名精确匹配，指定渠道 ID 的规则优先于渠道类型规则和预设"
        },
        maxItems: 64, default: [],
        items: {
          type: "object",
          title: { en: "Upstream model rule", zh: "上游模型规则" },
          required: ["channelType", "upstreamModel", "searchTool", "efforts"],
          properties: {
            channelType: {
              type: "integer", minimum: 1,
              title: { en: "Channel type number", zh: "渠道类型编号" }
            },
            channelId: {
              type: "integer", minimum: 1,
              title: { en: "Channel ID (optional)", zh: "渠道 ID（可选）" }
            },
            upstreamModel: {
              type: "string", minLength: 1, maxLength: 256,
              title: { en: "Exact upstream model or endpoint ID", zh: "上游模型全名或接入点 ID" }
            },
            searchTool: {
              type: "string", enum: ["web_search", "deepseek_web_search", "keep", "reject"],
              title: { en: "Web search tool", zh: "联网搜索工具" },
              enumTitles: [
                { en: "web_search", zh: "web_search" },
                { en: "deepseek_web_search", zh: "deepseek_web_search" },
                { en: "Pass through", zh: "原样传递" },
                { en: "Reject web search", zh: "拒绝联网搜索" }
              ]
            },
            efforts: {
              type: "array", uniqueItems: true, maxItems: 7,
              title: { en: "Supported efforts", zh: "支持的思考档位" },
              description: { en: "Leave empty to skip effort handling", zh: "留空时不处理思考强度" },
              items: {
                type: "string", title: { en: "Effort", zh: "思考强度" },
                enum: ["none", "minimal", "low", "medium", "high", "xhigh", "max"]
              }
            },
            defaultEffort: {
              type: "string", title: { en: "Model default (optional)", zh: "模型默认档位（可选）" },
              enum: ["", "none", "minimal", "low", "medium", "high", "xhigh", "max"],
              description: { en: "Omit to inherit the instance default", zh: "未填写时继承实例默认值" }
            }
          }
        }
      }
    }
  },
  samples: [
    {
      name: { en: "Flash with a function", zh: "Flash 搜索与函数工具共存" },
      format: "openai_responses", lang: "zh",
      body: {
        model: "deepseek-flash", input: "请联网核实 Python 3.14.2 的发布日期。",
        reasoning: { effort: "low" },
        tools: [
          { type: "function", name: "list_files", parameters: { type: "object", properties: {} } },
          { type: "web_search" }
        ]
      }
    },
    {
      name: { en: "Pro with thinking off", zh: "Pro 关闭思考" },
      format: "openai_responses", lang: "en",
      body: {
        model: "deepseek-v4-pro", input: "Check the latest Python release.",
        reasoning: { effort: "none" }, tools: [{ type: "web_search" }]
      }
    },
    {
      name: { en: "Qwen without search", zh: "千问关闭联网" },
      format: "openai_responses", lang: "zh",
      body: { model: "qwen3.8-max", input: "解释一下二分查找。" }
    }
  ]
};

// Only the host decides the channel. Re-evaluate it for every attempt.
const ORDER = ["none", "minimal", "low", "medium", "high", "xhigh", "max"];
const STANDARD = "web_search";
const NATIVE = "deepseek_web_search";
const DS_LEVELS = ["none", "low", "high", "max"];
const FLASH = { searchTool: NATIVE, efforts: DS_LEVELS };
const DS_STANDARD = { searchTool: STANDARD, efforts: DS_LEVELS };
const QWEN38 = { searchTool: STANDARD, efforts: ["none", "low", "medium", "xhigh"] };
const QWEN4 = { searchTool: STANDARD, efforts: ["none", "low", "high", "xhigh"] };
const SEED = { searchTool: STANDARD, efforts: ["none", "low", "medium", "high"] };
const GLM52 = { searchTool: STANDARD, efforts: ["none", "high", "max"] };
const GLM53 = { searchTool: STANDARD, efforts: ["low", "high", "max"] };

export function validateConfig(config) {
  // The host validates field types and enum values before calling this hook.
  const seen = new Set();
  for (const rule of config.routes || []) {
    if (!rule.upstreamModel.trim() || rule.upstreamModel !== rule.upstreamModel.trim()) {
      throw new Error("Use an exact upstream model name without surrounding whitespace");
    }
    const id = JSON.stringify([rule.channelType, rule.channelId || 0, rule.upstreamModel]);
    if (seen.has(id)) throw new Error("Duplicate channel and upstream model rule");
    seen.add(id);
    if (rule.defaultEffort && !rule.efforts.includes(rule.defaultEffort)) {
      throw new Error("The model default must be one of its supported efforts");
    }
  }
}

function preset(type, upstream, client) {
  if (type === 43) {
    if (upstream === "deepseek-flash" || upstream === "deepseek-v4-flash") return FLASH;
    if (upstream === "deepseek-v4-pro") return DS_STANDARD;
  }
  if (type === 17) {
    switch (upstream) {
      case "qwen3.8-flash":
      case "qwen3.8-max":
        return QWEN38;
      case "qwen4-max":
        return QWEN4;
      case "deepseek-v4.1-flash-1214":
      case "deepseek-v4.1-flash":
        return DS_STANDARD;
    }
  }
  if (type !== 45) return null;

  // Ark endpoint IDs do not identify a model family. Only use known aliases
  // when an opaque endpoint was selected, never over a different named model.
  const name = upstream.startsWith("ep-") ? client.split("@")[0] : upstream;
  switch (name) {
    case "doubao-seed":
    case "doubao-seed-2-1-pro-260915":
      return SEED;
    case "glm":
    case "glm-5-2-260617":
      return GLM52;
    case "glm-5.3-flash":
    case "glm-5-3-flash-260828":
      return GLM53;
    case "deepseek-v4-flash":
    case "deepseek-v4.1-flash":
    case "deepseek-v4-1-flash-261214":
    case "deepseek-v4-pro":
    case "deepseek-v4-pro-ga-260813":
      return DS_STANDARD;
    default:
      return null;
  }
}

function routeFor(ctx) {
  if (ctx.format !== "openai_responses" || ctx.path !== "/v1/responses" || !ctx.channel) return null;
  const upstream = ctx.upstreamModel;
  if (typeof upstream !== "string" || !upstream) return null;
  let byType = null;
  for (const rule of (ctx.config && ctx.config.routes) || []) {
    if (rule.channelType !== ctx.channel.type || rule.upstreamModel !== upstream) continue;
    if (rule.channelId === undefined) byType = rule;
    else if (rule.channelId === ctx.channel.id) return rule;
  }
  return byType || preset(ctx.channel.type, upstream, ctx.model || "");
}

function reject(code, message) {
  return { action: "reject", code: code, message: message };
}

export function request(ctx, req) {
  const rule = routeFor(ctx);
  if (!rule || !rule.efforts.length) return { action: "continue" };
  const config = ctx.config || {};
  const summary = req.summary || {};
  const body = req.body || {};
  const selected = summary.reasoningEffort || (body.reasoning && body.reasoning.effort);
  const policy = config.unsupportedEffort || "keep";
  if (selected !== undefined && selected !== "") {
    if (rule.efforts.includes(selected) || policy === "keep") return { action: "continue" };
    if (policy === "lower") {
      // Do not turn thinking on, turn it off, or raise the requested effort.
      for (let i = ORDER.indexOf(selected) - 1; i > 0; i--) {
        if (rule.efforts.includes(ORDER[i])) {
          return {
            action: "continue",
            effects: [{ type: "reasoning.set", effort: ORDER[i], override: true }],
            notice: {
              en: "Lowered an unsupported effort to " + ORDER[i],
              zh: "所选档位不受支持，已降至 " + ORDER[i]
            }
          };
        }
      }
    }
    return reject("reasoning.unsupported", "This route does not support the requested effort. Supported levels are " + rule.efforts.join(", "));
  }

  // A native thinking switch is also an explicit choice.
  if (body.thinking != null || body.enable_thinking != null || body.reasoning_effort != null) {
    return { action: "continue" };
  }
  let effort = rule.defaultEffort === undefined ? config.defaultEffort : rule.defaultEffort;
  const longEffort = config.longTextEffort || "high";
  if (config.longTextChars > 0 && summary.totalTextLength >= config.longTextChars && rule.efforts.includes(longEffort)) {
    effort = longEffort;
  }
  if (!effort || !rule.efforts.includes(effort)) return { action: "continue" };
  return { action: "continue", effects: [{ type: "reasoning.set", effort: effort, override: false }] };
}

function nativeConflict(body, tools) {
  if (tools.some(tool => tool && ["custom", "namespace", "tool_search"].includes(tool.type))) {
    return "DeepSeek web search cannot be combined with custom, namespace or tool_search tools";
  }
  if (body.previous_response_id != null || body.conversation != null || body.top_logprobs != null) {
    return "Remove previous_response_id, conversation and top_logprobs when using DeepSeek web search";
  }
  if (body.text && body.text.format && body.text.format.type !== "text") {
    return "DeepSeek web search requires plain text output";
  }
  if (body.web_search_options != null) return "DeepSeek web search does not accept web_search_options";
  if (Array.isArray(body.input) && body.input.some(item => item && item.type === "item_reference")) {
    return "DeepSeek web search cannot use item_reference inputs";
  }
  return "";
}

export function outbound(ctx, req) {
  if (ctx.config && ctx.config.adaptSearch === false) return { action: "continue" };
  const rule = routeFor(ctx);
  if (!rule || rule.searchTool === "keep") return { action: "continue" };
  const body = req.body || {};
  const tools = body.tools;
  if (tools == null || body.tool_choice === "none") return { action: "continue" };
  if (!Array.isArray(tools)) return reject("search.invalid_tools", "The tools field must be an array");

  // Function names, nested definitions and previous tool outputs are unrelated.
  let index = -1;
  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    if (!tool || (tool.type !== STANDARD && tool.type !== NATIVE)) continue;
    if (index >= 0) return reject("search.duplicate", "Declare only one web search tool");
    index = i;
  }
  if (index < 0) return { action: "continue" };
  const target = rule.searchTool;
  if (target === "reject") return reject("search.unsupported", "Web search is disabled for this route");
  const choice = body.tool_choice;
  if (target === NATIVE) {
    const problem = nativeConflict(body, tools);
    if (problem) return reject("search.incompatible", problem);
    if (choice === "required" && tools[index].type !== NATIVE) {
      return reject("search.choice", "DeepSeek treats required as auto. Select auto explicitly before translating search");
    }
  } else if (tools.some(tool => tool && tool.type === "deepseek_read_url")) {
    return reject("search.incompatible", "The standard search tool cannot be combined with deepseek_read_url");
  }
  const translating = tools[index].type !== target;
  if ((translating || target === NATIVE) && choice && typeof choice === "object" && choice.type !== "function") {
    return reject("search.choice", "Use automatic tool selection when translating a web search tool");
  }
  if (!translating) return { action: "continue" };

  // Never broaden a restricted search by dropping filters, location or other options.
  if (Object.keys(tools[index]).some(key => key !== "type")) {
    return reject("search.options", "Search tool options cannot be translated safely. Use a compatible route or a bare search tool");
  }
  return {
    action: "continue",
    effects: [{
      type: "json.patch",
      ops: [{ op: "replace", path: "/tools/" + index + "/type", value: target }]
    }]
  };
}
