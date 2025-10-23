import { TextBy } from '@comneed/textby';

// 정적 생성 강제 (빌드 시 정적 파일 생성)
export const dynamic = 'force-static';

export async function GET() {
  try {
    // TextBy 인스턴스 생성
    const textby = new TextBy();

    // 템플릿 렌더링 - 경로만 제공하면 자동으로 파일 로드
    const markdown = await textby.render({
      template: './templates/docs.md',
      data: './data/site-info.json',
    });

    // 마크다운 텍스트 응답
    return new Response(markdown, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  } catch (error) {
    console.error('Error generating llms.txt:', error);
    return new Response('Internal Server Error', {
      status: 500,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  }
}
