
import { Language } from '../types';

export const translations = {
  en: {
    meta: {
      name: "ZustAiEditor",
      description: "A clean, AI-powered rich text editor.",
    },
    toolbar: {
      lightTheme: "Light Theme",
      darkTheme: "Dark Theme",
      warmTheme: "Warm Theme",
      export: "Export Options",
      exportMarkdown: "Export Markdown",
      exportHtml: "Export HTML",
      viewSource: "View Source Code",
      viewVisual: "Switch to Visual Editor",
      source: "Source",
      visual: "Visual",
      aiAssistant: "AI Assistant",
      settings: "AI Settings",
      undo: "Undo",
      redo: "Redo",
      sans: "Sans",
      serif: "Serif",
      mono: "Mono",
      arial: "Arial",
      normal: "Normal",
      small: "Small",
      large: "Large",
      huge: "Huge",
      language: "Language",
      plainText: "Plain Text",
      paragraph: "Paragraph",
      heading1: "Heading 1",
      heading2: "Heading 2",
      quote: "Quote",
      codeBlock: "Code Block",
      bold: "Bold",
      italic: "Italic",
      underline: "Underline",
      strikethrough: "Strikethrough",
      textColor: "Text Color",
      highlightColor: "Highlight Color",
      clearFormatting: "Clear Formatting",
      alignLeft: "Align Left",
      alignCenter: "Align Center",
      alignRight: "Align Right",
      bulletList: "Bullet List",
      numberedList: "Numbered List",
      insertLink: "Insert Link",
      insertImage: "Insert Image",
      insertAttachment: "Insert Attachment",
      switchLanguage: "Switch Language (EN/中文/DE)"
    },
    editor: {
      placeholder: "Start writing...",
      htmlPlaceholder: "<!-- Start typing HTML... -->",
      markdownPlaceholder: "# Start typing Markdown...",
      chars: "characters",
      livePreview: "Live Preview",
      format: "Format",
      copy: "Copy",
      copied: "Copied",
      splitPreview: "Split Preview"
    },
    ai: {
      modalTitleDraft: "Draft with AI",
      modalTitleEdit: "Refine Selection",
      promptPlaceholderDraft: "E.g., Write an introduction for a blog post about AI...",
      promptPlaceholderEdit: "Or type custom instructions...",
      generating: "Generating...",
      tryAgain: "Try Again",
      insertText: "Insert Text",
      replaceSelection: "Replace Selection",
      actions: {
        fixGrammar: "Fix Grammar & Spelling",
        improveWriting: "Improve Writing",
        makeShorter: "Make Shorter",
        makeLonger: "Make Longer",
        makeProfessional: "Make Professional",
        makeCasual: "Make Casual",
        custom: "Custom Prompt"
      },
      helper: "What would you like to write about?"
    },
    settings: {
      title: "AI Configuration",
      provider: "Provider",
      apiKey: "API Key",
      model: "Model Name",
      baseUrl: "Base URL (Optional)",
      save: "Save Configuration",
      cancel: "Cancel",
      providers: {
        gemini: "Google Gemini",
        deepseek: "DeepSeek",
        tencent: "Tencent Cloud (Hunyuan)"
      },
      placeholder: {
        apiKey: "Enter your API key",
        model: "e.g., gemini-2.5-flash"
      },
      help: "Your API key is stored locally in your browser."
    },
    linkModal: {
      title: "Insert Link",
      placeholder: "https://example.com",
      cancel: "Cancel",
      insert: "Insert Link"
    },
    error: {
      generic: "Error generating content. Please check your settings and try again.",
      missingKey: "Please configure your API Key in Settings."
    }
  },
  zh: {
    meta: {
      name: "ZustAiEditor",
      description: "一个简洁的 AI 驱动富文本编辑器。",
    },
    toolbar: {
      lightTheme: "浅色主题",
      darkTheme: "深色主题",
      warmTheme: "暖色主题",
      export: "导出选项",
      exportMarkdown: "导出 Markdown",
      exportHtml: "导出 HTML",
      viewSource: "查看源码",
      viewVisual: "切换可视化编辑",
      source: "源码",
      visual: "可视化",
      aiAssistant: "AI 助手",
      settings: "AI 设置",
      undo: "撤销",
      redo: "重做",
      sans: "Sans",
      serif: "Serif",
      mono: "Mono",
      arial: "Arial",
      normal: "默认",
      small: "小号",
      large: "大号",
      huge: "特大",
      language: "语言",
      plainText: "纯文本",
      paragraph: "段落",
      heading1: "标题 1",
      heading2: "标题 2",
      quote: "引用",
      codeBlock: "代码块",
      bold: "加粗",
      italic: "斜体",
      underline: "下划线",
      strikethrough: "删除线",
      textColor: "文字颜色",
      highlightColor: "背景颜色",
      clearFormatting: "清除格式",
      alignLeft: "左对齐",
      alignCenter: "居中对齐",
      alignRight: "右对齐",
      bulletList: "无序列表",
      numberedList: "有序列表",
      insertLink: "插入链接",
      insertImage: "插入图片",
      insertAttachment: "插入附件",
      switchLanguage: "切换语言 (EN/中文/DE)"
    },
    editor: {
      placeholder: "开始写作...",
      htmlPlaceholder: "<!-- 开始输入 HTML... -->",
      markdownPlaceholder: "# 开始输入 Markdown...",
      chars: "字符",
      livePreview: "实时预览",
      format: "格式化",
      copy: "复制",
      copied: "已复制",
      splitPreview: "分屏预览"
    },
    ai: {
      modalTitleDraft: "AI 写作",
      modalTitleEdit: "优化选中文本",
      promptPlaceholderDraft: "例如：写一篇关于人工智能的博客文章引言...",
      promptPlaceholderEdit: "或者输入自定义指令...",
      generating: "生成中...",
      tryAgain: "重试",
      insertText: "插入文本",
      replaceSelection: "替换选中",
      actions: {
        fixGrammar: "修复语法和拼写",
        improveWriting: "润色文章",
        makeShorter: "精简内容",
        makeLonger: "扩充内容",
        makeProfessional: "更专业",
        makeCasual: "更通俗",
        custom: "自定义提示词"
      },
      helper: "你想写点什么？"
    },
    settings: {
      title: "AI 配置",
      provider: "模型提供商",
      apiKey: "API Key",
      model: "模型名称",
      baseUrl: "Base URL (可选)",
      save: "保存配置",
      cancel: "取消",
      providers: {
        gemini: "Google Gemini",
        deepseek: "DeepSeek",
        tencent: "腾讯云 (混元)"
      },
      placeholder: {
        apiKey: "输入您的 API Key",
        model: "例如：deepseek-chat"
      },
      help: "您的 API Key 仅存储在本地浏览器中。"
    },
    linkModal: {
      title: "插入链接",
      placeholder: "https://example.com",
      cancel: "取消",
      insert: "插入链接"
    },
    error: {
      generic: "生成内容时出错，请检查设置并重试。",
      missingKey: "请在设置中配置您的 API Key。"
    }
  },
  de: {
    meta: {
      name: "ZustAiEditor",
      description: "Ein sauberer, KI-gestützter Rich-Text-Editor.",
    },
    toolbar: {
      lightTheme: "Helles Design",
      darkTheme: "Dunkles Design",
      warmTheme: "Warmes Design",
      export: "Exportoptionen",
      exportMarkdown: "Als Markdown exportieren",
      exportHtml: "Als HTML exportieren",
      viewSource: "Quellcode anzeigen",
      viewVisual: "Zum visuellen Editor wechseln",
      source: "Quelle",
      visual: "Visuell",
      aiAssistant: "KI-Assistent",
      settings: "KI-Einstellungen",
      undo: "Rückgängig",
      redo: "Wiederholen",
      sans: "Sans",
      serif: "Serif",
      mono: "Mono",
      arial: "Arial",
      normal: "Normal",
      small: "Klein",
      large: "Groß",
      huge: "Riesig",
      language: "Sprache",
      plainText: "Klartext",
      paragraph: "Absatz",
      heading1: "Überschrift 1",
      heading2: "Überschrift 2",
      quote: "Zitat",
      codeBlock: "Codeblock",
      bold: "Fett",
      italic: "Kursiv",
      underline: "Unterstrichen",
      strikethrough: "Durchgestrichen",
      textColor: "Textfarbe",
      highlightColor: "Hervorhebungsfarbe",
      clearFormatting: "Formatierung löschen",
      alignLeft: "Linksbündig",
      alignCenter: "Zentriert",
      alignRight: "Rechtsbündig",
      bulletList: "Aufzählung",
      numberedList: "Nummerierte Liste",
      insertLink: "Link einfügen",
      insertImage: "Bild einfügen",
      insertAttachment: "Anhang einfügen",
      switchLanguage: "Sprache wechseln (EN/中文/DE)"
    },
    editor: {
      placeholder: "Beginnen Sie zu schreiben...",
      htmlPlaceholder: "<!-- HTML eingeben... -->",
      markdownPlaceholder: "# Markdown eingeben...",
      chars: "Zeichen",
      livePreview: "Live-Vorschau",
      format: "Formatieren",
      copy: "Kopieren",
      copied: "Kopiert",
      splitPreview: "Geteilte Vorschau"
    },
    ai: {
      modalTitleDraft: "Entwurf mit KI",
      modalTitleEdit: "Auswahl verfeinern",
      promptPlaceholderDraft: "z.B. Schreiben Sie eine Einleitung für einen Blogbeitrag...",
      promptPlaceholderEdit: "Oder geben Sie benutzerdefinierte Anweisungen ein...",
      generating: "Generiere...",
      tryAgain: "Erneut versuchen",
      insertText: "Text einfügen",
      replaceSelection: "Auswahl ersetzen",
      actions: {
        fixGrammar: "Grammatik & Rechtschreibung korrigieren",
        improveWriting: "Schreibstil verbessern",
        makeShorter: "Kürzen",
        makeLonger: "Erweitern",
        makeProfessional: "Professioneller machen",
        makeCasual: "Lockerer machen",
        custom: "Benutzerdefinierte Eingabe"
      },
      helper: "Worüber möchten Sie schreiben?"
    },
    settings: {
      title: "KI-Konfiguration",
      provider: "Anbieter",
      apiKey: "API-Schlüssel",
      model: "Modellname",
      baseUrl: "Basis-URL (Optional)",
      save: "Konfiguration speichern",
      cancel: "Abbrechen",
      providers: {
        gemini: "Google Gemini",
        deepseek: "DeepSeek",
        tencent: "Tencent Cloud (Hunyuan)"
      },
      placeholder: {
        apiKey: "Geben Sie Ihren API-Schlüssel ein",
        model: "z.B. gemini-2.5-flash"
      },
      help: "Ihr API-Schlüssel wird lokal in Ihrem Browser gespeichert."
    },
    linkModal: {
      title: "Link einfügen",
      placeholder: "https://beispiel.de",
      cancel: "Abbrechen",
      insert: "Link einfügen"
    },
    error: {
      generic: "Fehler beim Generieren des Inhalts. Bitte überprüfen Sie Ihre Einstellungen.",
      missingKey: "Bitte konfigurieren Sie Ihren API-Schlüssel in den Einstellungen."
    }
  }
};
