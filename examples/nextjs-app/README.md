# @acme/docs

ACME 모노레포 문서 사이트 - Next.js 14 + TextBy 통합 예시

## ✨ 주요 기능

- 📝 **TextBy 통합**: JSON 데이터를 LLM-friendly 마크다운으로 자동 변환
- ⚡ **Next.js App Router**: 최신 Next.js 14 App Router 사용
- 🎯 **정적 생성**: `/llms.txt` 엔드포인트를 빌드 시 정적 생성
- 🔄 **Hot Module Replacement**: 개발 중 즉시 업데이트

## 🚀 시작하기

### 개발 서버 실행

```bash
pnpm dev
```

서버가 시작되면 다음 주소에서 확인:
- 메인 페이지: http://localhost:3002
- llms.txt: http://localhost:3002/llms.txt

### 빌드

```bash
pnpm build
pnpm start
```

## 📁 프로젝트 구조

```
apps/docs/
├── src/
│   └── app/
│       ├── llms.txt/
│       │   └── route.ts          # TextBy 엔드포인트
│       ├── layout.tsx
│       └── page.tsx
├── templates/
│   └── docs.md                    # TextBy 템플릿 파일
├── data/
│   └── site-info.json             # 사이트 데이터
└── package.json
```

## 🎯 TextBy 사용 예시

### 1. 데이터 파일 (data/site-info.json)

```json
{
  "title": "ACME Documentation",
  "description": "Comprehensive documentation",
  "features": [
    {
      "name": "TextBy Integration",
      "description": "Generate LLM-friendly docs"
    }
  ]
}
```

### 2. 템플릿 파일 (templates/docs.md)

```markdown
# {{ title }}

> {{ description }}

## Features

{% for feature in features %}
- **{{ feature.name }}**: {{ feature.description }}
{% endfor %}
```

### 3. Next.js Route Handler (src/app/llms.txt/route.ts)

```typescript
import { TextBy } from '@comneed/textby';

export const dynamic = 'force-static';

export async function GET() {
  const textby = new TextBy();

  const markdown = await textby.render({
    template: './templates/docs.md',
    data: siteData
  });

  return new Response(markdown, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
```

## 🔄 데이터 업데이트

`data/site-info.json` 파일을 수정하면 개발 서버가 자동으로 업데이트됩니다.

템플릿 파일(`templates/docs.md`)도 마찬가지로 수정하면 즉시 반영됩니다.

## 📦 사용된 패키지

- `@comneed/textby` - JSON to Markdown 변환기 (workspace 패키지)
- `@acme/core` - 공통 컴포넌트
- `@acme/utils` - 유틸리티 함수
- `next` - Next.js 14
- `react` - React 18

## 🌐 배포

Next.js의 정적 생성을 사용하므로, 빌드 후 어떤 정적 호스팅에도 배포 가능:

- Vercel
- Netlify
- Cloudflare Pages
- GitHub Pages

## 💡 주요 포인트

1. **Workspace 의존성**: `@comneed/textby`를 `workspace:*`로 참조
2. **정적 생성**: `export const dynamic = 'force-static'`로 빌드 시 생성
3. **캐싱**: `Cache-Control` 헤더로 성능 최적화
4. **타입 안전성**: 모든 패키지에서 TypeScript 타입 공유

## 🔗 관련 문서

- [TextBy 패키지 문서](../../packages/textby/README.md)
- [Next.js 공식 문서](https://nextjs.org/docs)
