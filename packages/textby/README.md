# @comneed/textby

> JSON 데이터를 LLM-friendly 마크다운으로 변환하는 템플릿 기반 생성기

## ✨ 특징

- 📝 **다양한 템플릿 형식**: `.md`, `.mdx`, `.liquid` 파일 지원
- 🔧 **간단한 API**: 직관적이고 사용하기 쉬운 인터페이스
- 🚀 **TypeScript 지원**: 완전한 타입 안전성
- 📦 **프레임워크 독립적**: Node.js, Next.js, Express 등 어디서나 사용 가능
- 🎨 **강력한 템플릿 문법**: 변수, 반복문, 조건문, 필터 지원

## 📦 설치

```bash
pnpm add @comneed/textby
# or
npm install @comneed/textby
# or
yarn add @comneed/textby
```

## 🚀 빠른 시작

### SPA (React, Vue, Svelte 등)에서 사용하기

브라우저 환경에서는 인라인 템플릿 문자열과 객체 데이터를 사용합니다:

```typescript
import { TextBy } from '@comneed/textby';

const textby = new TextBy();

// 인라인 템플릿 + 객체 데이터
const markdown = await textby.render({
  template: `
# {{ name }}

> {{ description }}

## Skills
{% for skill in skills %}
- {{ skill }}
{% endfor %}
  `,
  data: {
    name: "Jongmyeong Yu",
    description: "Full Stack Developer",
    skills: ["React", "Next.js", "TypeScript"]
  }
});

console.log(markdown);
```

### 서버사이드 (Node.js, Next.js, Express)에서 사용하기

서버 환경에서는 파일 경로를 사용할 수 있습니다:

**1. 템플릿 파일 작성 (templates/portfolio.md)**

```markdown
# {{ name }} ({{ fullName }})

> {{ description }}

## Skills

{% for category in skillCategories %}
### {{ category.category }}
{{ category.skills | join: ", " }}
{% endfor %}
```

**2. 데이터 파일 작성 (data/portfolio.json)**

```json
{
  "name": "Jongmyeong Yu",
  "fullName": "유종명",
  "description": "Full Stack Developer",
  "skillCategories": [
    {
      "category": "Frontend",
      "skills": ["React", "Next.js", "TypeScript"]
    }
  ]
}
```

**3. 마크다운 생성**

```typescript
import { TextBy } from '@comneed/textby';

const textby = new TextBy();

// 방법 1: 파일 경로 모두 사용 (가장 간단!)
const markdown = await textby.render({
  template: './templates/portfolio.md',
  data: './data/portfolio.json'  // JSON 파일 자동 로드
});

// 방법 2: 템플릿 파일 + 객체 데이터
const markdown2 = await textby.render({
  template: './templates/portfolio.md',
  data: {
    name: "Jongmyeong Yu",
    // ... 데이터
  }
});

// 방법 3: 파일로 저장
await textby.renderToFile({
  template: './templates/portfolio.md',
  data: './data/portfolio.json',
  output: './public/portfolio.txt'
});
```

## 📚 API 문서

### `TextBy` 클래스

#### `render(options: RenderOptions): Promise<string>`

템플릿과 데이터를 받아 마크다운 문자열을 생성합니다.

**Parameters:**

```typescript
interface RenderOptions {
  /** 템플릿 문자열 또는 파일 경로 */
  template: string;
  /** 템플릿에 주입할 데이터 (객체 또는 JSON 파일 경로) */
  data: Record<string, any> | string;
  /** 템플릿이 파일 경로인지 여부 (기본값: 자동 감지) */
  isFilePath?: boolean;
}
```

**예시:**

```typescript
// 방법 1: 파일 템플릿 + JSON 파일 (서버사이드)
const result1 = await textby.render({
  template: './templates/portfolio.md',
  data: './data/portfolio.json'  // JSON 파일 자동 로드
});

// 방법 2: 파일 템플릿 + 객체 데이터 (서버사이드)
const result2 = await textby.render({
  template: './templates/portfolio.md',
  data: myData
});

// 방법 3: 인라인 템플릿 + 객체 데이터 (SPA)
const result3 = await textby.render({
  template: '# {{ name }}\n{{ description }}',
  data: { name: 'John', description: 'Developer' }
});
```

#### `renderToFile(options: RenderToFileOptions): Promise<void>`

템플릿을 렌더링하고 파일로 저장합니다.

**Parameters:**

```typescript
interface RenderToFileOptions extends RenderOptions {
  /** 출력 파일 경로 */
  output: string;
}
```

**예시:**

```typescript
await textby.renderToFile({
  template: './templates/portfolio.md',
  data: portfolioData,
  output: './public/llms.txt'
});
```

#### `registerFilter(name: string, filter: Function): void`

커스텀 Liquid 필터를 등록합니다.

**예시:**

```typescript
textby.registerFilter('uppercase', (value: string) => {
  return value.toUpperCase();
});

// 템플릿에서 사용
// {{ name | uppercase }}
```

#### `registerTag(name: string, tag: any): void`

커스텀 Liquid 태그를 등록합니다.

**예시:**

```typescript
textby.registerTag('highlight', {
  parse(token) {
    this.content = token.args;
  },
  render(ctx) {
    return `**${this.content}**`;
  }
});
```

## 🎯 사용 사례

### 1. 서버사이드: 포트폴리오 llms.txt 생성

```typescript
import { TextBy } from '@comneed/textby';

const textby = new TextBy();

// JSON 파일 사용 (권장)
await textby.renderToFile({
  template: './templates/portfolio.md',
  data: './data/portfolio.json',  // 자동 로드
  output: './public/llms.txt'
});

// 또는 객체 직접 전달
await textby.renderToFile({
  template: './templates/portfolio.md',
  data: {
    name: 'Your Name',
    skills: ['JavaScript', 'TypeScript', 'React'],
    projects: [/* ... */]
  },
  output: './public/llms.txt'
});
```

### 2. SPA: 동적 마크다운 생성

```typescript
import { TextBy } from '@comneed/textby';

function generateReadme(userData) {
  const textby = new TextBy();

  // 인라인 템플릿 사용
  const markdown = await textby.render({
    template: `
# {{ name }}

## 프로필
- Email: {{ email }}
- GitHub: {{ github }}

## 스킬
{% for skill in skills %}
- {{ skill }}
{% endfor %}
    `,
    data: userData
  });

  return markdown;
}
```

### 3. API 문서 생성

```typescript
await textby.renderToFile({
  template: './templates/api-docs.md',
  data: './data/api-spec.json',  // OpenAPI 스펙 등
  output: './docs/api.txt'
});
```

## 📖 템플릿 문법

TextBy는 강력한 템플릿 문법을 지원합니다. 주요 문법:

### 변수 출력

```liquid
{{ variableName }}
{{ object.property }}
{{ array[0] }}
```

### 반복문

```liquid
{% for item in items %}
  {{ item.name }}
{% endfor %}

{% for item in items limit:3 %}
  제한된 반복
{% endfor %}
```

### 조건문

```liquid
{% if condition %}
  내용
{% elsif otherCondition %}
  다른 내용
{% else %}
  기본 내용
{% endif %}
```

### 필터

```liquid
{{ text | upcase }}
{{ text | downcase }}
{{ array | join: ", " }}
{{ text | append: "suffix" }}
{{ text | prepend: "prefix" }}
{{ number | plus: 5 }}
{{ text | replace: "old", "new" }}
```

더 많은 필터와 문법은 [LiquidJS 공식 문서](https://liquidjs.com)를 참고하세요.

## 🧩 템플릿 조합 (Template Composition)

TextBy는 템플릿을 재사용 가능한 조각으로 분리하여 조합할 수 있는 강력한 기능을 제공합니다.

### 기본 개념

1. **{% include %}** - 부모 스코프를 공유하는 partial 포함
2. **{% render %}** - 격리된 스코프의 partial 렌더링
3. **{% layout %}** - 레이아웃 상속 및 블록 오버라이드

### 브라우저 환경: 인메모리 템플릿

SPA (React, Vue 등)에서는 인메모리 템플릿 시스템을 사용합니다:

```typescript
import { TextBy } from '@comneed/textby';

const textby = new TextBy({
  templates: {
    // Partial 템플릿 정의
    'header': `# {{ name }}\n> 📧 Email: {{ email }}`,
    'skills': `## Skills\n{% for skill in skills %}- {{ skill }}\n{% endfor %}`,
    'footer': `---\n*Generated with TextBy*`,
  },
});

// 메인 템플릿에서 partials 조합
const result = await textby.render({
  template: `
{% include 'header' %}

{% include 'skills' %}

{% include 'footer' %}
  `,
  data: {
    name: 'John Doe',
    email: 'john@example.com',
    skills: ['React', 'TypeScript', 'Node.js']
  }
});
```

### Node.js 환경: 파일 기반 템플릿

서버 환경에서는 파일 시스템을 사용합니다:

```typescript
import { TextBy } from '@comneed/textby';

const textby = new TextBy({
  root: './templates',           // 메인 템플릿 디렉토리
  partials: './templates/partials', // partial 템플릿 디렉토리
  layouts: './templates/layouts',   // layout 템플릿 디렉토리
  extname: '.liquid'             // 자동 확장자 추가
});

// 파일에서 자동 로드
const result = await textby.render({
  template: './templates/main.liquid',
  data: userData
});
```

### {% include %} - 부모 스코프 공유

`{% include %}`는 부모 템플릿의 모든 변수에 접근할 수 있습니다:

```liquid
// main.liquid
{% assign greeting = "Hello" %}
{% include 'welcome' %}

// partials/welcome.liquid
{{ greeting }}, {{ name }}!  <!-- 부모의 greeting과 name 모두 사용 가능 -->
```

**변수 전달 방법:**

```liquid
<!-- 1. with...as: 단일 변수 전달 -->
{% assign product = products[0] %}
{% include 'product-card' with product as item %}

<!-- 2. 명시적 변수 전달 -->
{% include 'product-card', title: product.title, price: product.price %}

<!-- 3. 부모 스코프 자동 공유 (기본) -->
{% include 'product-card' %}
```

### {% render %} - 격리된 스코프

`{% render %}`는 명시적으로 전달된 변수만 사용 가능합니다 (더 안전):

```liquid
// main.liquid
{% assign greeting = "Hello" %}
{% render 'welcome', name: user.name %}

// partials/welcome.liquid
{{ greeting }}, {{ name }}!  <!-- greeting은 undefined, name만 사용 가능 -->
```

**변수 전달 방법:**

```liquid
<!-- 1. with...as: 단일 변수 전달 -->
{% render 'product-card' with product as item %}

<!-- 2. 명시적 변수 전달 -->
{% render 'product-card', title: product.title, price: product.price %}

<!-- 3. for 반복: 배열의 각 요소마다 렌더링 -->
{% render 'product-card' for products as product %}
```

### {% layout %} - 레이아웃 상속

레이아웃 상속으로 공통 구조를 재사용합니다:

```liquid
// layouts/default.liquid
<!DOCTYPE html>
<html>
<head>
  <title>{{ title }}</title>
</head>
<body>
  {% block header %}
    <h1>기본 헤더</h1>
  {% endblock %}

  {% block content %}
    <!-- 페이지별 내용이 들어갈 위치 -->
  {% endblock %}

  {% block footer %}
    <footer>© 2024</footer>
  {% endblock %}
</body>
</html>

// pages/home.liquid
{% layout 'default', title: 'Home Page' %}

{% block header %}
  <h1>커스텀 홈 헤더</h1>
{% endblock %}

{% block content %}
  <p>홈 페이지 내용</p>
{% endblock %}

<!-- footer 블록은 오버라이드하지 않아 기본값 사용 -->
```

### 전역 변수 (Globals)

모든 템플릿에서 접근 가능한 전역 변수를 설정할 수 있습니다:

```typescript
const textby = new TextBy({
  templates: {
    'header': `# {{ siteName }}\n> {{ tagline }}`,
  },
  globals: {
    siteName: 'My Awesome Site',
    tagline: 'Building the Future',
    currentYear: new Date().getFullYear()
  }
});
```

### 실전 예제: 포트폴리오 생성기

#### 브라우저 (React/Vue)

```typescript
import { TextBy } from '@comneed/textby';

const textby = new TextBy({
  templates: {
    // Layout
    'portfolio-layout': `
{% block header %}{% endblock %}
{% block content %}{% endblock %}
{% block footer %}{% endblock %}
    `,

    // Partials
    'profile-header': `# {{ name }} ({{ role }})
> 📧 {{ email }} | 🔗 {{ website }}`,

    'skills-section': `## 🛠️ Technical Skills
{% for category in skillCategories %}
### {{ category.name }}
{{ category.skills | join: " • " }}
{% endfor %}`,

    'project-card': `### 📦 {{ title }}
{{ description }}
**Tech Stack:** {{ techStack | join: ", " }}
{% if github %}🔗 [GitHub]({{ github }}){% endif %}`,

    'footer': `---
*Last Updated: {{ lastUpdated }}*
*Generated with @comneed/textby*`
  },
  globals: {
    lastUpdated: new Date().toLocaleDateString()
  }
});

// 사용
const portfolio = await textby.render({
  template: `
{% layout 'portfolio-layout' %}

{% block header %}
{% render 'profile-header', name: name, role: role, email: email, website: website %}
{% endblock %}

{% block content %}
{% include 'skills-section' %}

## 🚀 Featured Projects
{% for project in projects %}
{% render 'project-card', title: project.title, description: project.description,
         techStack: project.techStack, github: project.github %}
{% endfor %}
{% endblock %}

{% block footer %}
{% include 'footer' %}
{% endblock %}
  `,
  data: {
    name: 'John Doe',
    role: 'Full Stack Developer',
    email: 'john@example.com',
    website: 'https://johndoe.dev',
    skillCategories: [
      {
        name: 'Frontend',
        skills: ['React', 'Vue', 'TypeScript']
      },
      {
        name: 'Backend',
        skills: ['Node.js', 'Python', 'Go']
      }
    ],
    projects: [
      {
        title: 'E-Commerce Platform',
        description: 'Full-featured online shopping platform',
        techStack: ['React', 'Node.js', 'MongoDB'],
        github: 'https://github.com/john/ecommerce'
      }
    ]
  }
});
```

#### Node.js (파일 기반)

**디렉토리 구조:**
```
templates/
├── layouts/
│   └── portfolio-layout.liquid
├── partials/
│   ├── profile-header.liquid
│   ├── skills-section.liquid
│   ├── project-card.liquid
│   └── footer.liquid
└── main.liquid
```

**코드:**
```typescript
const textby = new TextBy({
  root: './templates',
  partials: './templates/partials',
  layouts: './templates/layouts',
  extname: '.liquid',
  globals: {
    lastUpdated: new Date().toLocaleDateString()
  }
});

const portfolio = await textby.render({
  template: './templates/main.liquid',
  data: './data/portfolio.json'
});
```

### 템플릿 조합 베스트 프랙티스

1. **{% render %} vs {% include %}**
   - 재사용 가능한 컴포넌트: `{% render %}` (격리된 스코프)
   - 부모 컨텍스트가 필요한 경우: `{% include %}` (공유 스코프)

2. **네이밍 규칙**
   - 컴포넌트: `component-name.liquid`
   - 레이아웃: `layout-name.liquid`
   - Partial: `_partial-name.liquid` (선택사항)

3. **디렉토리 구조**
   ```
   templates/
   ├── layouts/       # 페이지 레이아웃
   ├── partials/      # 재사용 가능한 조각
   ├── components/    # 독립적인 컴포넌트
   └── pages/         # 최종 페이지
   ```

4. **성능 고려사항**
   - 브라우저: 인메모리 템플릿 권장 (번들 크기 주의)
   - 서버: 파일 기반 + 캐싱 활용

## 🔧 개발

```bash
# 의존성 설치
pnpm install

# 빌드
pnpm build

# 개발 모드
pnpm dev

# 테스트
pnpm test

# 린트
pnpm lint
```

## 📄 라이선스

MIT

## 🌐 Node.js 서버 통합

Express, Fastify 등 Node.js 서버에서도 사용 가능합니다.

```typescript
import express from 'express';
import { TextBy } from '@comneed/textby';

const app = express();
const textby = new TextBy();

app.get('/llms.txt', async (req, res) => {
  const markdown = await textby.render({
    template: './templates/profile.md',
    data: profileData
  });

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(markdown);
});

app.listen(3000);
```

## 📦 실제 사용 예시

모노레포의 `apps/docs` 앱에서 TextBy를 실제로 사용하는 완전한 예시를 확인할 수 있습니다:

```bash
cd apps/docs
pnpm dev
# http://localhost:3002/llms.txt 접속
```

## ⚡ Next.js 통합

### App Router (Next.js 13+)

```typescript
// app/llms.txt/route.ts
import { TextBy } from '@comneed/textby';

export const dynamic = 'force-static'; // 정적 생성

export async function GET() {
  const textby = new TextBy();

  const markdown = await textby.render({
    template: './templates/profile.md', // 또는 .mdx
    data: profileData
  });

  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600',
    },
  });
}
```

### Pages Router

```typescript
// pages/api/llms.txt.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { TextBy } from '@comneed/textby';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const textby = new TextBy();

  const markdown = await textby.render({
    template: './templates/profile.mdx',
    data: profileData
  });

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(200).send(markdown);
}
```

**실제 작동 예시**: `apps/docs` 앱에서 완전한 Next.js 통합을 확인할 수 있습니다.

## 📋 지원하는 템플릿 형식

- **`.md`** - 표준 마크다운 파일
- **`.mdx`** - MDX 파일 (마크다운 + 확장 문법)
- **`.liquid`** - Liquid 템플릿 파일

모든 형식에서 동일한 템플릿 문법을 사용할 수 있습니다.

## 🙏 크레딧

- [llmstxt.org](https://llmstxt.org/) - LLM-friendly 문서 표준
