
import { GoogleGenAI } from "@google/genai";
import { AIActionType, Language, AIConfig } from "../types";

// --- Prompts & Instructions ---

const SYSTEM_INSTRUCTIONS = {
  en: "You are an expert writing assistant for a rich text editor. Generate high-quality content that fits the context. Use basic HTML tags for formatting if needed: <p>, <ul>, <ol>, <li>, <b>, <i>, <h2>. DO NOT use Markdown. DO NOT use code blocks. Output ONLY the content inside valid HTML tags.",
  zh: "你是一个专业的富文本编辑器写作助手。生成符合语境的高质量内容。如果需要，使用基本的 HTML 标签进行格式化：<p>, <ul>, <ol>, <li>, <b>, <i>, <h2>。不要使用 Markdown。不要使用代码块。仅输出包含在有效 HTML 标签内的内容。",
  de: "Sie sind ein professioneller Schreibassistent für einen Rich-Text-Editor. Erstellen Sie hochwertige Inhalte, die zum Kontext passen. Verwenden Sie bei Bedarf grundlegende HTML-Tags zur Formatierung: <p>, <ul>, <ol>, <li>, <b>, <i>, <h2>. Verwenden Sie KEIN Markdown. Verwenden Sie KEINE Codeblöcke. Geben Sie NUR den Inhalt innerhalb gültiger HTML-Tags aus."
};

const EDIT_INSTRUCTIONS = {
  en: "You are a professional editor. Output ONLY the rewritten text with basic HTML formatting (<b>, <i>) where appropriate. Do not add commentary.",
  zh: "你是一位专业编辑。仅输出重写后的文本，并适当使用基本的 HTML 格式（<b>, <i>）。不要添加评论。",
  de: "Sie sind ein professioneller Redakteur. Geben Sie NUR den umgeschriebenen Text mit grundlegender HTML-Formatierung (<b>, <i>) aus, wo dies angemessen ist. Fügen Sie keine Kommentare hinzu."
};

const PROMPTS = {
  en: {
    [AIActionType.FIX_GRAMMAR]: "Fix grammar and spelling errors in this text.",
    [AIActionType.IMPROVE_WRITING]: "Improve the flow, clarity, and vocabulary of this text.",
    [AIActionType.MAKE_SHORTER]: "Condense this text to be more concise.",
    [AIActionType.MAKE_LONGER]: "Expand on this text with more detail.",
    [AIActionType.CHANGE_TONE_PROFESSIONAL]: "Rewrite this text to be professional and formal.",
    [AIActionType.CHANGE_TONE_CASUAL]: "Rewrite this text to be casual and friendly.",
    [AIActionType.CONTINUE_WRITING]: "Continue writing based on this text.",
    default: "Improve this text."
  },
  zh: {
    [AIActionType.FIX_GRAMMAR]: "修复这段文本的语法和拼写错误。",
    [AIActionType.IMPROVE_WRITING]: "改善这段文本的流畅度、清晰度和词汇。",
    [AIActionType.MAKE_SHORTER]: "将这段文本压缩得更简洁。",
    [AIActionType.MAKE_LONGER]: "详细扩展这段文本。",
    [AIActionType.CHANGE_TONE_PROFESSIONAL]: "将这段文本重写得更专业、更正式。",
    [AIActionType.CHANGE_TONE_CASUAL]: "将这段文本重写得更随和、更友好。",
    [AIActionType.CONTINUE_WRITING]: "根据这段文本继续写作。",
    default: "优化这段文本。"
  },
  de: {
    [AIActionType.FIX_GRAMMAR]: "Korrigieren Sie Grammatik- und Rechtschreibfehler in diesem Text.",
    [AIActionType.IMPROVE_WRITING]: "Verbessern Sie den Fluss, die Klarheit und den Wortschatz dieses Textes.",
    [AIActionType.MAKE_SHORTER]: "Kürzen Sie diesen Text, damit er prägnanter ist.",
    [AIActionType.MAKE_LONGER]: "Erweitern Sie diesen Text mit weiteren Details.",
    [AIActionType.CHANGE_TONE_PROFESSIONAL]: "Schreiben Sie diesen Text professionell und formell um.",
    [AIActionType.CHANGE_TONE_CASUAL]: "Schreiben Sie diesen Text locker und freundlich um.",
    [AIActionType.CONTINUE_WRITING]: "Schreiben Sie basierend auf diesem Text weiter.",
    default: "Verbessern Sie diesen Text."
  }
};

// --- Helpers for OpenAI Compatible APIs (DeepSeek, Tencent) ---

async function streamOpenAICompatible(
  config: AIConfig,
  messages: any[],
  onChunk: (text: string) => void
): Promise<string> {
  if (!config.apiKey) throw new Error("API Key is missing");

  const url = `${config.baseUrl || 'https://api.deepseek.com'}/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      messages: messages,
      stream: true
    })
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API Error: ${response.status} ${err}`);
  }

  if (!response.body) throw new Error("No response body");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data: ')) {
        const dataStr = trimmed.slice(6);
        if (dataStr === '[DONE]') continue;
        try {
          const json = JSON.parse(dataStr);
          const content = json.choices?.[0]?.delta?.content || '';
          if (content) {
            fullText += content;
            onChunk(content);
          }
        } catch (e) {
          console.warn("Error parsing chunk", e);
        }
      }
    }
  }

  return fullText;
}

// --- Main Interface ---

export const streamAIDraft = async (
  prompt: string,
  context: string,
  language: Language,
  config: AIConfig,
  onChunk: (text: string) => void
): Promise<string> => {
  const systemInstruction = SYSTEM_INSTRUCTIONS[language];
  const fullPrompt = `
    Context (Current Document):
    """
    ${context.substring(0, 3000)}...
    """
    
    User Task: ${prompt}
  `;

  // Google Gemini
  if (config.provider === 'gemini') {
    const apiKey = config.apiKey || process.env.API_KEY;
    if (!apiKey) throw new Error("Gemini API Key Missing");

    const ai = new GoogleGenAI({ apiKey });
    const responseStream = await ai.models.generateContentStream({
      model: config.model || 'gemini-2.5-flash',
      contents: fullPrompt,
      config: { systemInstruction }
    });

    let fullText = '';
    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }
    return fullText;
  }

  // DeepSeek & Tencent (OpenAI Compatible)
  if (config.provider === 'deepseek' || config.provider === 'tencent') {
    return streamOpenAICompatible(
      config, 
      [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: fullPrompt }
      ], 
      onChunk
    );
  }

  throw new Error(`Provider ${config.provider} not implemented`);
};

export const performAIEdit = async (
  action: AIActionType,
  selectedText: string,
  language: Language,
  config: AIConfig,
  customPrompt?: string
): Promise<string> => {
  const systemInstruction = EDIT_INSTRUCTIONS[language];
  
  let userPrompt = "";
  if (action === AIActionType.CUSTOM) {
    userPrompt = customPrompt || PROMPTS[language].default;
  } else {
    userPrompt = PROMPTS[language][action] || PROMPTS[language].default;
  }
  
  const content = `${userPrompt}\n\nText to Process:\n"""${selectedText}"""`;

  // Gemini
  if (config.provider === 'gemini') {
     const apiKey = config.apiKey || process.env.API_KEY;
     if (!apiKey) throw new Error("Gemini API Key Missing");

     const ai = new GoogleGenAI({ apiKey });
     const response = await ai.models.generateContent({
      model: config.model || 'gemini-2.5-flash',
      contents: content,
      config: { systemInstruction }
    });
    return response.text || "";
  }

  // DeepSeek & Tencent
  if (config.provider === 'deepseek' || config.provider === 'tencent') {
    // For non-streaming edit, we can just reuse the streaming function and ignore intermediate chunks, 
    // or implement a non-streaming fetch. To save code size, we'll use stream and collect.
    let result = '';
    await streamOpenAICompatible(
      config,
      [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: content }
      ],
      (chunk) => { result += chunk; }
    );
    return result;
  }

  throw new Error("Provider not supported");
};