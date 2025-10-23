import { Liquid } from 'liquidjs';

// 환경 감지: 브라우저가 아닌 환경 (Node.js, Deno 등)
const isBrowserEnvironment = typeof window !== 'undefined' && typeof document !== 'undefined';
const isNodeEnvironment = !isBrowserEnvironment && typeof process !== 'undefined' && process.versions?.node;

// 파일 시스템 모듈 동적 로딩 (Node.js 환경에서만)
async function loadFileSystem() {
  if (isBrowserEnvironment) {
    throw new Error('File system operations are not available in browser environment. Use inline templates and object data instead.');
  }

  if (!isNodeEnvironment) {
    throw new Error('File system operations are only available in Node.js environment.');
  }

  const fs = await import('fs');
  const path = await import('path');
  return { fs, path };
}

export interface TextByOptions {
  /**
   * 템플릿 루트 디렉토리 (Node.js 환경)
   * 파일 기반 템플릿 조합 시 기본 경로
   */
  root?: string | string[];

  /**
   * Partials 디렉토리 (Node.js 환경)
   * {% include %}, {% render %} 태그가 참조하는 템플릿 위치
   */
  partials?: string | string[];

  /**
   * Layouts 디렉토리 (Node.js 환경)
   * {% layout %} 태그가 참조하는 템플릿 위치
   */
  layouts?: string | string[];

  /**
   * 인메모리 템플릿 맵 (브라우저 환경)
   * 파일 시스템 없이 템플릿 조합을 사용할 수 있습니다
   *
   * @example
   * ```typescript
   * {
   *   'header': '<h1>{{ title }}</h1>',
   *   'footer': '<footer>© {{ year }}</footer>',
   *   'layout': 'Header\n{% block content %}{% endblock %}\nFooter'
   * }
   * ```
   */
  templates?: Record<string, string>;

  /**
   * 전역 변수
   * 모든 템플릿에서 접근 가능한 변수들
   */
  globals?: Record<string, any>;

  /**
   * 파일 확장자 (기본값: '')
   * 템플릿 파일명에 자동으로 추가될 확장자
   */
  extname?: string;
}

export interface RenderOptions {
  /** 템플릿 문자열 또는 파일 경로 */
  template: string;
  /** 템플릿에 주입할 데이터 (객체 또는 JSON 파일 경로) */
  data: Record<string, any> | string;
  /** 템플릿이 파일 경로인지 여부 (기본값: 자동 감지) */
  isFilePath?: boolean;
}

export interface RenderToFileOptions extends RenderOptions {
  /** 출력 파일 경로 */
  output: string;
}

/**
 * TextBy - LLM-friendly 텍스트 생성기
 * LiquidJS 템플릿 엔진을 사용하여 구조화된 데이터를 텍스트로 변환합니다.
 * 템플릿 조합(include, render, layout) 기능을 완벽하게 지원합니다.
 */
export class TextBy {
  private engine: Liquid;

  /**
   * @param options - TextBy 옵션
   *
   * @example
   * ```typescript
   * // Node.js: 파일 기반 템플릿 조합
   * const textby = new TextBy({
   *   root: './templates',
   *   partials: './templates/partials',
   *   layouts: './templates/layouts',
   *   extname: '.liquid'
   * });
   *
   * // 브라우저: 인메모리 템플릿
   * const textby = new TextBy({
   *   templates: {
   *     'header': '<h1>{{ title }}</h1>',
   *     'footer': '<footer>© {{ year }}</footer>'
   *   }
   * });
   * ```
   */
  constructor(options: TextByOptions = {}) {
    this.engine = new Liquid({
      root: options.root,
      partials: options.partials,
      layouts: options.layouts,
      templates: options.templates,
      globals: options.globals,
      extname: options.extname || '',
    });
  }

  /**
   * 템플릿과 데이터를 받아 마크다운 문자열을 생성합니다.
   *
   * @example
   * ```typescript
   * const textby = new TextBy();
   *
   * // 인라인 템플릿 + 객체 데이터
   * const result1 = await textby.render({
   *   template: '# {{ name }}\n{{ description }}',
   *   data: { name: 'John', description: 'Developer' }
   * });
   *
   * // 파일 템플릿 + 객체 데이터
   * const result2 = await textby.render({
   *   template: './templates/portfolio.liquid',
   *   data: portfolioData
   * });
   *
   * // 파일 템플릿 + JSON 파일 (자동 로드)
   * const result3 = await textby.render({
   *   template: './templates/portfolio.liquid',
   *   data: './data/portfolio.json'
   * });
   * ```
   */
  async render(options: RenderOptions): Promise<string> {
    const { template, data, isFilePath } = options;

    // 브라우저 환경에서는 명시적으로 isFilePath: true가 아니면 인라인으로 처리
    let shouldLoadFromFile = false;

    if (isBrowserEnvironment) {
      // 브라우저에서는 명시적 지정이 있고 true일 때만 (에러 발생 예정)
      shouldLoadFromFile = isFilePath === true;
    } else {
      // Node.js 환경: 파일 확장자 또는 상대/절대 경로 패턴으로 자동 감지
      shouldLoadFromFile = isFilePath ??
        (template.startsWith('./') ||
         template.startsWith('../') ||
         template.startsWith('/') ||
         template.match(/^[A-Za-z]:[\\\/]/) !== null || // Windows 절대 경로
         template.endsWith('.md') ||
         template.endsWith('.mdx') ||
         template.endsWith('.liquid'));
    }

    let templateString: string;

    if (shouldLoadFromFile) {
      // 파일에서 템플릿 로드 (Node.js 전용)
      const { fs, path } = await loadFileSystem();
      const templatePath = path.resolve(template);
      templateString = fs.readFileSync(templatePath, 'utf-8');
    } else {
      // 인라인 템플릿 사용 (브라우저/Node.js 모두 가능)
      templateString = template;
    }

    // 데이터 처리: 문자열이면 JSON 파일로 간주하고 로드
    let processedData: Record<string, any>;

    if (typeof data === 'string') {
      // 브라우저에서는 JSON 파일 로드 불가
      if (isBrowserEnvironment) {
        throw new Error('Cannot load JSON files in browser environment. Use object data instead.');
      }

      // Node.js: JSON 파일 로드
      const { fs, path } = await loadFileSystem();
      const dataPath = path.resolve(data);
      const fileContent = fs.readFileSync(dataPath, 'utf-8');
      processedData = JSON.parse(fileContent);
    } else {
      processedData = data;
    }

    // LiquidJS로 렌더링
    return this.engine.parseAndRender(templateString, processedData);
  }

  /**
   * 템플릿을 렌더링하고 파일로 저장합니다.
   *
   * @example
   * ```typescript
   * const textby = new TextBy();
   *
   * await textby.renderToFile({
   *   template: './templates/portfolio.liquid',
   *   data: portfolioData,
   *   output: './public/llms.txt'
   * });
   * ```
   */
  async renderToFile(options: RenderToFileOptions): Promise<void> {
    const { output, ...renderOptions } = options;
    const markdown = await this.render(renderOptions);

    const { fs, path } = await loadFileSystem();

    // 출력 디렉토리 생성 (없으면)
    const outputDir = path.dirname(path.resolve(output));
    fs.mkdirSync(outputDir, { recursive: true });

    // 파일 저장
    fs.writeFileSync(path.resolve(output), markdown, 'utf-8');
  }

  /**
   * 커스텀 Liquid 필터를 등록합니다.
   *
   * @example
   * ```typescript
   * const textby = new TextBy();
   *
   * textby.registerFilter('uppercase', (value: string) => {
   *   return value.toUpperCase();
   * });
   *
   * // 템플릿에서 사용: {{ name | uppercase }}
   * ```
   */
  registerFilter(name: string, filter: (...args: any[]) => any): void {
    this.engine.registerFilter(name, filter);
  }

  /**
   * 커스텀 Liquid 태그를 등록합니다.
   *
   * @example
   * ```typescript
   * const textby = new TextBy();
   *
   * textby.registerTag('highlight', {
   *   parse(token) {
   *     this.content = token.args;
   *   },
   *   render(ctx) {
   *     return `**${this.content}**`;
   *   }
   * });
   * ```
   */
  registerTag(name: string, tag: any): void {
    this.engine.registerTag(name, tag);
  }
}

// 편의 함수 export
export const createTextBy = () => new TextBy();
