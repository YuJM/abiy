<script setup lang="ts">
import { ref, watch } from 'vue';
import { TextBy } from '@comneed/textby';

interface UserData {
  name: string;
  email: string;
  skills: string[];
  projects: Array<{
    title: string;
    description: string;
  }>;
}

const markdown = ref<string>('');
const userData = ref<UserData>({
  name: 'Demo User',
  email: 'demo@example.com',
  skills: ['Vue', 'TypeScript', 'Vite'],
  projects: [
    {
      title: 'TextBy Library',
      description: 'JSON to Markdown converter for LLMs',
    },
    {
      title: 'Vue SPA Demo',
      description: 'Demonstrating TextBy in Vue',
    },
  ],
});

const generateMarkdown = async () => {
  // 템플릿 조합 기능: 인메모리 템플릿 사용
  const textby = new TextBy({
    templates: {
      // Partial 템플릿들
      'header': `# {{ name }}\n> 📧 Email: {{ email }}`,
      'skills-section': `## 🛠️ Skills\n{% for skill in skills %}- {{ skill }}\n{% endfor %}`,
      'project-card': `### 📦 {{ title }}\n{{ description }}`,
      'footer': `---\n*Generated with @comneed/textby in Vue* 💚`,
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
    data: userData.value,
  });

  markdown.value = result;
};

// 초기 생성
generateMarkdown();

// 데이터 변경 감지
watch(userData, generateMarkdown, { deep: true });
</script>

<template>
  <div class="app">
    <h1>Vue + TextBy Demo</h1>

    <div class="container">
      <div class="input-section">
        <h2>Input Data</h2>
        <label>
          Name:
          <input v-model="userData.name" type="text" />
        </label>
        <pre>{{ JSON.stringify(userData, null, 2) }}</pre>
      </div>

      <div class="output-section">
        <h2>Generated Markdown</h2>
        <pre>{{ markdown }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

h1 {
  color: #42b883;
  text-align: center;
  margin-bottom: 2rem;
}

.container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.input-section,
.output-section {
  border: 1px solid #444;
  border-radius: 8px;
  padding: 1.5rem;
  background-color: #1a1a1a;
}

h2 {
  color: #42b883;
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 1rem;
  color: #fff;
}

input {
  width: 100%;
  padding: 0.5rem;
  margin-top: 0.5rem;
  border: 1px solid #444;
  border-radius: 4px;
  background-color: #2a2a2a;
  color: #fff;
  font-size: 1rem;
}

pre {
  background-color: #2a2a2a;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 0.9rem;
  line-height: 1.5;
  color: #fff;
  border: 1px solid #444;
}

@media (max-width: 768px) {
  .container {
    grid-template-columns: 1fr;
  }
}
</style>
