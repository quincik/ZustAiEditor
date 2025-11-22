
// HTML Formatter Utility
export const formatHTML = (html: string): string => {
  if (!html) return '';
  
  let formatted = '';
  const pad = '  ';
  let indent = 0;
  
  // Normalize: remove newlines/whitespace between tags
  const cleanHtml = html.replace(/>\s+</g, '><').trim();
  
  // Split by tags allowing for text nodes to be separated
  const parts = cleanHtml.split(/(<[^>]+>)/g).filter(p => p.trim());
  
  parts.forEach((part) => {
    // Check for closing tag
    if (part.match(/^<\//)) {
      indent = Math.max(0, indent - 1);
      formatted += pad.repeat(indent) + part + '\n';
    } 
    // Check for self-closing or void tags
    else if (part.match(/^<.*(\/>)$/) || part.match(/^<(br|hr|img|input|meta|link|base|area|col|embed|param|source|track|wbr)/i)) {
      formatted += pad.repeat(indent) + part + '\n';
    }
    // Opening tag (excluding comments)
    else if (part.match(/^<[^!]/)) { 
      formatted += pad.repeat(indent) + part + '\n';
      indent++;
    }
    // Text or Comment
    else {
      formatted += pad.repeat(indent) + part + '\n';
    }
  });

  return formatted.trim();
};

// Simple HTML to Markdown converter
export const htmlToMarkdown = (element: HTMLElement): string => {
  let md = '';
  
  element.childNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      md += node.textContent;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tagName = el.tagName.toLowerCase();
      const content = htmlToMarkdown(el);
      
      switch (tagName) {
        case 'h1': md += `# ${content}\n\n`; break;
        case 'h2': md += `## ${content}\n\n`; break;
        case 'h3': md += `### ${content}\n\n`; break;
        case 'h4': md += `#### ${content}\n\n`; break;
        case 'p': md += `${content}\n\n`; break;
        case 'b':
        case 'strong': md += `**${content}**`; break;
        case 'i':
        case 'em': md += `*${content}*`; break;
        case 'u': md += `<u>${content}</u>`; break;
        case 's':
        case 'strike': md += `~~${content}~~`; break;
        case 'ul':
          Array.from(el.children).forEach(li => {
            md += `- ${htmlToMarkdown(li as HTMLElement)}\n`;
          });
          md += '\n';
          break;
        case 'ol':
          Array.from(el.children).forEach((li, index) => {
            md += `${index + 1}. ${htmlToMarkdown(li as HTMLElement)}\n`;
          });
          md += '\n';
          break;
        case 'blockquote': md += `> ${content}\n\n`; break;
        case 'a': md += `[${content}](${el.getAttribute('href')})`; break;
        case 'img': md += `![${el.getAttribute('alt') || 'image'}](${el.getAttribute('src')})\n\n`; break;
        case 'code':
            if (el.parentElement && el.parentElement.tagName.toLowerCase() === 'pre') {
                // Handled by 'pre' case to avoid double processing if possible, 
                // but here we catch inline code if parent isn't pre
                md += `\`${content}\``;
            } else {
                md += `\`${content}\``;
            }
            break;
        case 'pre':
            // Try to find code language class
            const codeEl = el.querySelector('code');
            const langClass = codeEl ? Array.from(codeEl.classList).find(c => c.startsWith('language-')) : '';
            const lang = langClass ? langClass.replace('language-', '') : '';
            md += `\`\`\`${lang}\n${codeEl ? codeEl.textContent : content}\n\`\`\`\n\n`; 
            break;
        case 'br': md += `\n`; break;
        case 'div': md += `${content}\n`; break;
        default: md += content;
      }
    }
  });
  
  return md;
};

// Simple Markdown to HTML converter
const parseInline = (text: string): string => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.*?)\*/g, '<i>$1</i>')
    .replace(/__(.*?)__/g, '<u>$1</u>')
    .replace(/~~(.*?)~~/g, '<s>$1</s>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" />')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
};

export const markdownToHtml = (md: string): string => {
  const lines = md.split('\n');
  let html = '';
  let inList = false;
  let listType = ''; 
  let inCodeBlock = false;
  let codeLang = '';

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]; // Don't trim immediately, need whitespace for code blocks
    
    // Code Block Handling
    if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
            html += `</code></pre>`;
            inCodeBlock = false;
        } else {
            if (inList) { html += `</${listType}>`; inList = false; }
            codeLang = line.trim().slice(3).trim();
            html += `<pre><code class="language-${codeLang}">`;
            inCodeBlock = true;
        }
        continue;
    }

    if (inCodeBlock) {
        html += line + '\n'; // Preserve structure
        continue;
    }

    line = line.trim(); // Safe to trim now

    if (!line) {
      if (inList) { html += `</${listType}>`; inList = false; }
      continue;
    }

    if (line.startsWith('# ')) {
      if (inList) { html += `</${listType}>`; inList = false; }
      html += `<h1>${parseInline(line.slice(2))}</h1>`;
      continue;
    }
    if (line.startsWith('## ')) {
      if (inList) { html += `</${listType}>`; inList = false; }
      html += `<h2>${parseInline(line.slice(3))}</h2>`;
      continue;
    }
    if (line.startsWith('### ')) {
      if (inList) { html += `</${listType}>`; inList = false; }
      html += `<h3>${parseInline(line.slice(4))}</h3>`;
      continue;
    }

    if (line.startsWith('> ')) {
      if (inList) { html += `</${listType}>`; inList = false; }
      html += `<blockquote>${parseInline(line.slice(2))}</blockquote>`;
      continue;
    }

    const isUl = line.startsWith('- ');
    const isOl = /^\d+\.\s/.test(line);
    
    if (isUl || isOl) {
      const currentType = isUl ? 'ul' : 'ol';
      const content = isUl ? line.slice(2) : line.replace(/^\d+\.\s/, '');
      
      if (!inList) {
        inList = true;
        listType = currentType;
        html += `<${listType}>`;
      } else if (listType !== currentType) {
        html += `</${listType}><${currentType}>`;
        listType = currentType;
      }
      
      html += `<li>${parseInline(content)}</li>`;
      continue;
    }

    if (inList) { html += `</${listType}>`; inList = false; }

    if (line.match(/^!\[(.*?)\]\((.*?)\)$/)) {
       html += parseInline(line) + '<br>';
       continue;
    }

    html += `<p>${parseInline(line)}</p>`;
  }
  
  if (inList) { html += `</${listType}>`; }
  if (inCodeBlock) { html += `</code></pre>`; }

  return html;
};