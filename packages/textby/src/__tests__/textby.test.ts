import { describe, it, expect, beforeEach } from 'vitest';
import { TextBy } from '../index';
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';

describe('TextBy', () => {
  let textby: TextBy;
  const testDir = join(__dirname, '__temp__');

  beforeEach(() => {
    textby = new TextBy();

    // 테스트 디렉토리 생성
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true });
    }
    mkdirSync(testDir, { recursive: true });
  });

  describe('render - 인라인 템플릿', () => {
    it('간단한 변수 치환', async () => {
      const result = await textby.render({
        template: '# {{ name }}',
        data: { name: 'John' },
      });

      expect(result).toBe('# John');
    });

    it('객체 속성 접근', async () => {
      const result = await textby.render({
        template: '{{ user.name }} - {{ user.email }}',
        data: {
          user: {
            name: 'John Doe',
            email: 'john@example.com',
          },
        },
      });

      expect(result).toBe('John Doe - john@example.com');
    });

    it('배열 반복문', async () => {
      const template = `{% for item in items %}{{ item }}{% unless forloop.last %}, {% endunless %}{% endfor %}`;

      const result = await textby.render({
        template,
        data: {
          items: ['React', 'TypeScript', 'Node.js'],
        },
      });

      expect(result).toBe('React, TypeScript, Node.js');
    });

    it('조건문', async () => {
      const template = `{% if isActive %}Active{% else %}Inactive{% endif %}`;

      const result1 = await textby.render({
        template,
        data: { isActive: true },
      });
      expect(result1).toBe('Active');

      const result2 = await textby.render({
        template,
        data: { isActive: false },
      });
      expect(result2).toBe('Inactive');
    });

    it('필터 사용 (join)', async () => {
      const result = await textby.render({
        template: '{{ skills | join: ", " }}',
        data: {
          skills: ['JavaScript', 'TypeScript', 'React'],
        },
      });

      expect(result).toBe('JavaScript, TypeScript, React');
    });
  });

  describe('render - 파일 템플릿', () => {
    it('.md 파일 템플릿 렌더링', async () => {
      const templatePath = join(testDir, 'template.md');
      const templateContent = `# {{ title }}\n\n{{ description }}`;

      writeFileSync(templatePath, templateContent, 'utf-8');

      const result = await textby.render({
        template: templatePath,
        data: {
          title: 'My Portfolio',
          description: 'Full Stack Developer',
        },
      });

      expect(result).toContain('# My Portfolio');
      expect(result).toContain('Full Stack Developer');
    });

    it('.liquid 파일 템플릿 렌더링', async () => {
      const templatePath = join(testDir, 'template.liquid');
      const templateContent = `{{ name | upcase }}`;

      writeFileSync(templatePath, templateContent, 'utf-8');

      const result = await textby.render({
        template: templatePath,
        data: { name: 'john' },
      });

      expect(result).toBe('JOHN');
    });

    it('복잡한 템플릿 렌더링', async () => {
      const templatePath = join(testDir, 'portfolio.md');
      const templateContent = `# {{ name }}

## Skills

{% for category in skillCategories %}
### {{ category.category }}
{{ category.skills | join: ", " }}
{% endfor %}

## Projects

{% for project in projects %}
**{{ project.title }}**
- {{ project.description }}
{% endfor %}`;

      writeFileSync(templatePath, templateContent, 'utf-8');

      const result = await textby.render({
        template: templatePath,
        data: {
          name: 'Jongmyeong Yu',
          skillCategories: [
            {
              category: 'Frontend',
              skills: ['React', 'Next.js'],
            },
            {
              category: 'Backend',
              skills: ['Node.js', 'Express'],
            },
          ],
          projects: [
            {
              title: 'Project A',
              description: 'Description A',
            },
            {
              title: 'Project B',
              description: 'Description B',
            },
          ],
        },
      });

      expect(result).toContain('# Jongmyeong Yu');
      expect(result).toContain('### Frontend');
      expect(result).toContain('React, Next.js');
      expect(result).toContain('### Backend');
      expect(result).toContain('Node.js, Express');
      expect(result).toContain('**Project A**');
      expect(result).toContain('Description A');
      expect(result).toContain('**Project B**');
      expect(result).toContain('Description B');
    });
  });

  describe('renderToFile', () => {
    it('파일로 저장', async () => {
      const templatePath = join(testDir, 'template.md');
      const outputPath = join(testDir, 'output.txt');

      writeFileSync(templatePath, '# {{ title }}', 'utf-8');

      await textby.renderToFile({
        template: templatePath,
        data: { title: 'Test Output' },
        output: outputPath,
      });

      expect(existsSync(outputPath)).toBe(true);

      const content = readFileSync(outputPath, 'utf-8');
      expect(content).toBe('# Test Output');
    });

    it('중첩 디렉토리 자동 생성', async () => {
      const templatePath = join(testDir, 'template.md');
      const outputPath = join(testDir, 'nested', 'deep', 'output.txt');

      writeFileSync(templatePath, '{{ content }}', 'utf-8');

      await textby.renderToFile({
        template: templatePath,
        data: { content: 'Nested output' },
        output: outputPath,
      });

      expect(existsSync(outputPath)).toBe(true);

      const content = readFileSync(outputPath, 'utf-8');
      expect(content).toBe('Nested output');
    });
  });

  describe('커스텀 필터', () => {
    it('커스텀 필터 등록 및 사용', async () => {
      textby.registerFilter('uppercase', (value: string) => {
        return value.toUpperCase();
      });

      const result = await textby.render({
        template: '{{ name | uppercase }}',
        data: { name: 'hello' },
      });

      expect(result).toBe('HELLO');
    });

    it('여러 커스텀 필터 체이닝', async () => {
      textby.registerFilter('reverse', (value: string) => {
        return value.split('').reverse().join('');
      });

      textby.registerFilter('uppercase', (value: string) => {
        return value.toUpperCase();
      });

      const result = await textby.render({
        template: '{{ name | reverse | uppercase }}',
        data: { name: 'hello' },
      });

      expect(result).toBe('OLLEH');
    });
  });

  describe('JSON 데이터 처리', () => {
    it('JSON 객체를 마크다운으로 변환', async () => {
      const jsonData = {
        name: 'Jongmyeong Yu',
        email: 'jongmyeong@example.com',
        skills: ['JavaScript', 'TypeScript', 'React'],
        experience: [
          {
            company: 'Company A',
            role: 'Frontend Developer',
            years: '2020-2022',
          },
          {
            company: 'Company B',
            role: 'Full Stack Developer',
            years: '2022-Present',
          },
        ],
      };

      const template = `# {{ name }}

**Email**: {{ email }}

## Skills
{{ skills | join: ", " }}

## Experience
{% for exp in experience %}
- **{{ exp.company }}** - {{ exp.role }} ({{ exp.years }})
{% endfor %}`;

      const result = await textby.render({
        template,
        data: jsonData,
      });

      expect(result).toContain('# Jongmyeong Yu');
      expect(result).toContain('**Email**: jongmyeong@example.com');
      expect(result).toContain('JavaScript, TypeScript, React');
      expect(result).toContain('**Company A** - Frontend Developer (2020-2022)');
      expect(result).toContain('**Company B** - Full Stack Developer (2022-Present)');
    });

    it('중첩된 JSON 객체 처리', async () => {
      const jsonData = {
        profile: {
          name: 'John',
          contact: {
            email: 'john@example.com',
            phone: '123-456-7890',
          },
        },
      };

      const result = await textby.render({
        template: '{{ profile.name }} - {{ profile.contact.email }}',
        data: jsonData,
      });

      expect(result).toBe('John - john@example.com');
    });
  });

  describe('JSON 파일 자동 로딩', () => {
    it('JSON 파일 경로로 데이터 로드', async () => {
      const dataPath = join(testDir, 'data.json');
      const templatePath = join(testDir, 'template.md');

      const jsonData = {
        title: 'My Project',
        description: 'A great project',
        features: ['Fast', 'Reliable', 'Scalable'],
      };

      writeFileSync(dataPath, JSON.stringify(jsonData), 'utf-8');
      writeFileSync(
        templatePath,
        `# {{ title }}\n\n{{ description }}\n\n{% for feature in features %}- {{ feature }}\n{% endfor %}`,
        'utf-8'
      );

      const result = await textby.render({
        template: templatePath,
        data: dataPath, // JSON 파일 경로로 제공
      });

      expect(result).toContain('# My Project');
      expect(result).toContain('A great project');
      expect(result).toContain('- Fast');
      expect(result).toContain('- Reliable');
      expect(result).toContain('- Scalable');
    });

    it('상대 경로로 JSON 파일 로드', async () => {
      const dataPath = join(testDir, 'portfolio.json');
      const templatePath = join(testDir, 'portfolio.md');

      const jsonData = {
        name: 'John Doe',
        skills: ['React', 'Node.js', 'TypeScript'],
      };

      writeFileSync(dataPath, JSON.stringify(jsonData), 'utf-8');
      writeFileSync(
        templatePath,
        `# {{ name }}\n\nSkills: {{ skills | join: ", " }}`,
        'utf-8'
      );

      const result = await textby.render({
        template: templatePath,
        data: dataPath,
      });

      expect(result).toContain('# John Doe');
      expect(result).toContain('Skills: React, Node.js, TypeScript');
    });

    it('잘못된 JSON 파일 경로는 에러 발생', async () => {
      const templatePath = join(testDir, 'template.md');
      writeFileSync(templatePath, '# {{ title }}', 'utf-8');

      await expect(
        textby.render({
          template: templatePath,
          data: join(testDir, 'non-existent.json'),
        })
      ).rejects.toThrow();
    });

    it('잘못된 JSON 형식은 에러 발생', async () => {
      const dataPath = join(testDir, 'invalid.json');
      const templatePath = join(testDir, 'template.md');

      writeFileSync(dataPath, 'invalid json content', 'utf-8');
      writeFileSync(templatePath, '# {{ title }}', 'utf-8');

      await expect(
        textby.render({
          template: templatePath,
          data: dataPath,
        })
      ).rejects.toThrow();
    });
  });

  describe('엣지 케이스', () => {
    it('빈 데이터 처리', async () => {
      const result = await textby.render({
        template: '# {{ title }}',
        data: {},
      });

      expect(result).toBe('# ');
    });

    it('빈 배열 처리', async () => {
      const result = await textby.render({
        template: '{% for item in items %}{{ item }}{% endfor %}',
        data: { items: [] },
      });

      expect(result).toBe('');
    });

    it('null/undefined 값 처리', async () => {
      const result = await textby.render({
        template: '{{ value }}',
        data: { value: null },
      });

      expect(result).toBe('');
    });
  });
});
