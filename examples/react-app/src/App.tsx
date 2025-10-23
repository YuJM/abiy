import { useState, useEffect } from 'react';
import { TextBy } from '@comneed/textby';
import './App.css';

interface UserData {
  name: string;
  email: string;
  skills: string[];
  projects: Array<{
    title: string;
    description: string;
  }>;
}

function App() {
  const [markdown, setMarkdown] = useState<string>('');
  const [userData, setUserData] = useState<UserData>({
    name: 'Demo User',
    email: 'demo@example.com',
    skills: ['React', 'TypeScript', 'Vite'],
    projects: [
      {
        title: 'TextBy Library',
        description: 'JSON to Markdown converter for LLMs',
      },
      {
        title: 'React SPA Demo',
        description: 'Demonstrating TextBy in React',
      },
    ],
  });

  useEffect(() => {
    const generateMarkdown = async () => {
      // 템플릿 조합 기능: 인메모리 템플릿 사용
      const textby = new TextBy({
        templates: {
          // Partial 템플릿들
          'header': `# {{ name }}\n> 📧 Email: {{ email }}`,
          'skills-section': `## 🛠️ Skills\n{% for skill in skills %}- {{ skill }}\n{% endfor %}`,
          'project-card': `### 📦 {{ title }}\n{{ description }}`,
          'footer': `---\n*Generated with @comneed/textby in React* ⚛️`,
        },
      });

      // 메인 템플릿에서 partials 조합
      const result = await textby.render({
        template: `
{% render 'header', name: name, email: email %}

{% include 'skills-section' %}

## 🚀 Projects
{% for project in projects %}
{% render 'project-card', title: project.title, description: project.description %}
{% endfor %}

{% include 'footer' %}
        `,
        data: userData,
      });

      setMarkdown(result);
    };

    generateMarkdown();
  }, [userData]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserData({ ...userData, name: e.target.value });
  };

  return (
    <div className="app">
      <h1>React + TextBy Demo</h1>

      <div className="container">
        <div className="input-section">
          <h2>Input Data</h2>
          <label>
            Name:
            <input
              type="text"
              value={userData.name}
              onChange={handleNameChange}
            />
          </label>
          <pre>{JSON.stringify(userData, null, 2)}</pre>
        </div>

        <div className="output-section">
          <h2>Generated Markdown</h2>
          <pre>{markdown}</pre>
        </div>
      </div>
    </div>
  );
}

export default App;
