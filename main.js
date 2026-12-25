// One command: paste an arXiv link, get a note about the paper.
const { Plugin, Modal, Notice, Setting, requestUrl, getLanguage, normalizePath } = require('obsidian');

const TEXT = {
  en: {
    command: 'Add an arXiv paper', field: 'arXiv link or number', add: 'Add note',
    sent: 'Only the arXiv number and your language are sent to HypePaper.',
    ideas: 'Key ideas', abstract: 'Abstract', read: 'Read the full analysis', code: 'Code',
    bad: 'This is not an arXiv link or number.', none: 'HypePaper does not have this paper yet.',
    busy: 'HypePaper did not answer. Try again in a little while.',
  },
  ko: {
    command: 'arXiv 논문 추가', field: 'arXiv 링크나 번호', add: '노트 만들기',
    sent: 'arXiv 번호와 사용 언어만 HypePaper로 보내요.',
    ideas: '핵심 아이디어', abstract: '초록', read: '전체 분석 읽기', code: '코드',
    bad: 'arXiv 링크나 번호가 아니에요.', none: '이 논문은 아직 HypePaper에 없어요.',
    busy: 'HypePaper에서 답을 받지 못했어요. 잠시 뒤 다시 해 주세요.',
  },
  ja: {
    command: 'arXiv 論文を追加', field: 'arXiv のリンクまたは番号', add: 'ノートを作成',
    sent: 'HypePaper に送信するのは arXiv 番号と表示言語だけです。',
    ideas: '主なアイデア', abstract: '概要', read: '分析の全文を読む', code: 'コード',
    bad: 'arXiv のリンクまたは番号ではありません。', none: 'この論文はまだ HypePaper にありません。',
    busy: 'HypePaper から応答がありませんでした。しばらくしてからお試しください。',
  },
  zh: {
    command: '添加 arXiv 论文', field: 'arXiv 链接或编号', add: '创建笔记',
    sent: '只会向 HypePaper 发送 arXiv 编号和界面语言。',
    ideas: '核心思路', abstract: '摘要', read: '阅读完整分析', code: '代码',
    bad: '这不是 arXiv 链接或编号。', none: 'HypePaper 暂未收录这篇论文。',
    busy: 'HypePaper 暂时没有响应，请稍后重试。',
  },
};
// How to tell that a text is already written in the reader's language.
const SCRIPT = { ko: /[가-힣]/, ja: /[ぁ-んァ-ヶ]/, 'zh-Hans': /[一-鿿]/ };

function arxivId(text) {
  return text.trim().match(/^(?:arxiv:\s*|(?:https?:\/\/)?(?:www\.|export\.)?arxiv\.org\/(?:abs|pdf|html)\/)?(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?(?:[?#].*)?$/i)?.[1] ?? null;
}

// The one-sentence summary can still be English. Then the start of the translated analysis is shown instead:
// whole sentences only, before any formula and within 400 characters.
function summary(paper, code) {
  const short = paper.quick_summary ?? '';
  if (!SCRIPT[code] || SCRIPT[code].test(short) || paper.analysis_language !== code) return short;
  const first = (paper.analysis_preview ?? '').split(/\n\s*\n/).map((p) => p.trim())
    .find((p) => p && !/^(#|[-*+|>]\s|\d+[.)]\s|\||!\[|<!--|\*[^*])/.test(p)) ?? '';
  const text = first.replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s*\n\s*/g, ' ');
  return text.split('$')[0].slice(0, 400).match(/^.*(?:[。！？]|[.!?](?=\s|$))/)?.[0] ?? short;
}

function note(paper, id, code, t) {
  const mine = (s) => !SCRIPT[code] || SCRIPT[code].test(s);
  const ideas = (paper.key_ideas ?? []).filter(Boolean);
  // JSON strings are valid YAML, so a title with a colon or a quote is safe.
  const props = {
    title: paper.title, authors: paper.authors ?? [], published: paper.published_date ?? undefined,
    arxiv: `https://arxiv.org/abs/${id}`,
    code: /^https:\/\/github\.com\//.test(paper.github_url ?? '') ? paper.github_url : undefined,
  };
  const out = ['---', ...Object.entries(props).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${JSON.stringify(v)}`), '---', ''];
  const lead = summary(paper, code);
  if (lead) out.push(lead, '');
  if (ideas.length && ideas.every(mine)) out.push(`## ${t.ideas}`, '', ...ideas.map((s) => `- ${s.replace(/\s*\n\s*/g, ' ')}`), '');
  if (paper.analysis_languages?.length) {
    const path = code !== 'en' && paper.analysis_languages.includes(code) ? `/${code}` : '';
    out.push(`[${t.read}](https://hypepaper.app/analyses/${encodeURIComponent(paper.id)}${path}?utm_source=obsidian&utm_medium=plugin&utm_campaign=obsidian-plugin)`, '');
  }
  if (paper.abstract) out.push(`## ${t.abstract}`, '', paper.abstract, '');
  return out.join('\n');
}

class AddPaper extends Modal {
  constructor(app, t, submit) { super(app); this.t = t; this.submit = submit; }

  onOpen() {
    let value = '';
    this.setTitle(this.t.command);
    const go = () => { if (value.trim()) { this.close(); this.submit(value); } };
    new Setting(this.contentEl).setName(this.t.field).setDesc(this.t.sent).addText((c) => {
      c.setPlaceholder('1706.03762').onChange((v) => { value = v; });
      c.inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) go(); });
    });
    new Setting(this.contentEl).addButton((b) => b.setButtonText(this.t.add).setCta().onClick(go));
  }

  onClose() { this.contentEl.empty(); }
}

module.exports = class HypePaper extends Plugin {
  onload() {
    const lang = getLanguage().slice(0, 2);
    this.code = lang === 'zh' ? 'zh-Hans' : lang;
    this.t = TEXT[lang] ?? TEXT.en;
    this.addCommand({
      id: 'add-paper', name: this.t.command,
      callback: () => new AddPaper(this.app, this.t, (v) => this.add(v)).open(),
    });
  }

  async add(text) {
    const id = arxivId(text);
    if (!id) return void new Notice(this.t.bad);
    let paper;
    try {
      const query = SCRIPT[this.code] ? `?language=${this.code}` : '';
      const r = await requestUrl({ url: `https://api.hypepaper.app/api/v1/papers/public/${id}${query}`, throw: false });
      if (r.status === 404) return void new Notice(this.t.none);
      if (r.status !== 200) throw new Error(`HypePaper answered ${r.status}`);
      paper = r.json;
    } catch (e) {
      console.error(e);
      return void new Notice(this.t.busy);
    }
    const name = paper.title.replace(/[\\/:*?"<>|#^[\]]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+/, '').slice(0, 120).trim() || id;
    const folder = this.app.fileManager.getNewFileParent('').path;
    const path = normalizePath(`${folder}/${name}.md`);
    // An existing note is opened, never overwritten.
    const file = this.app.vault.getAbstractFileByPath(path) ?? await this.app.vault.create(path, note(paper, id, this.code, this.t));
    await this.app.workspace.getLeaf(true).openFile(file);
  }
};
