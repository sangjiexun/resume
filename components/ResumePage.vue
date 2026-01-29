<template>
  <div class="max-w-4xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
    <!-- 语言切换按钮 -->
    <div class="language-switch flex justify-end p-4 bg-gray-100">
      <button 
        class="language-btn px-4 py-2 mx-1 rounded-md" 
        :class="{ 'bg-blue-500 text-white': currentLang === 'zh', 'bg-gray-200 text-gray-700': currentLang !== 'zh' }"
        @click="switchLang('zh')"
      >
        中文
      </button>
      <button 
        class="language-btn px-4 py-2 mx-1 rounded-md" 
        :class="{ 'bg-blue-500 text-white': currentLang === 'en', 'bg-gray-200 text-gray-700': currentLang !== 'en' }"
        @click="switchLang('en')"
      >
        English
      </button>
    </div>

    <!-- 个人信息部分 -->
    <div class="personal-info flex flex-col md:flex-row items-center p-6 bg-gradient-to-r from-blue-50 to-gray-50">
      <div class="avatar mr-0 md:mr-6 mb-4 md:mb-0">
        <img src="/avatar.jpg" alt="Avatar" class="w-32 h-32 rounded-full object-cover border-4 border-white shadow">
      </div>
      <div class="info text-center md:text-left">
        <h2 class="text-2xl font-bold text-gray-900">{{ resume.name }}</h2>
        <p class="text-gray-600 mb-2">{{ resume.title }}</p>
        <div class="contact-info space-y-1">
          <p v-for="(item, index) in resume.contact" :key="index" class="text-sm text-gray-600">
            {{ item }}
          </p>
        </div>
      </div>
    </div>

    <!-- 内容部分 -->
    <div class="content p-6">
      <!-- 个人简介 -->
      <section class="mb-8">
        <h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">{{ currentLang === 'zh' ? '个人简介' : 'Profile' }}</h3>
        <p class="text-gray-600 leading-relaxed">{{ resume.profile[currentLang] }}</p>
      </section>

      <!-- 工作经历 -->
      <section class="mb-8">
        <h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">{{ currentLang === 'zh' ? '工作经历' : 'Work Experience' }}</h3>
        <div class="space-y-6">
          <div v-for="(job, index) in resume.workExperience" :key="index" class="job-item">
            <div class="flex justify-between items-start mb-2">
              <h4 class="text-lg font-medium text-gray-900">{{ job.company }}</h4>
              <span class="text-sm text-gray-500">{{ job.period }}</span>
            </div>
            <p class="text-md font-medium text-gray-700 mb-2">{{ job.position }}</p>
            <ul class="list-disc list-inside text-gray-600 space-y-2">
              <li v-for="(desc, i) in job.description[currentLang]" :key="i">{{ desc }}</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 教育背景 -->
      <section class="mb-8">
        <h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">{{ currentLang === 'zh' ? '教育背景' : 'Education' }}</h3>
        <div class="space-y-4">
          <div v-for="(edu, index) in resume.education" :key="index" class="edu-item">
            <div class="flex justify-between items-start mb-2">
              <h4 class="text-lg font-medium text-gray-900">{{ edu.school }}</h4>
              <span class="text-sm text-gray-500">{{ edu.period }}</span>
            </div>
            <p class="text-gray-600">{{ edu.major }}</p>
          </div>
        </div>
      </section>

      <!-- 技术技能 -->
      <section class="mb-8">
        <h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">{{ currentLang === 'zh' ? '技术技能' : 'Technical Skills' }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- 技能雷达图 -->
          <div class="skill-radar">
            <h4 class="text-lg font-medium text-gray-900 mb-4">{{ currentLang === 'zh' ? '技能雷达图' : 'Skill Radar' }}</h4>
            <div ref="radarChart" class="w-full h-64"></div>
          </div>
          <!-- 技能条形图 -->
          <div class="skill-bar">
            <h4 class="text-lg font-medium text-gray-900 mb-4">{{ currentLang === 'zh' ? '技能熟练度' : 'Skill Proficiency' }}</h4>
            <div ref="barChart" class="w-full h-64"></div>
          </div>
        </div>
      </section>

      <!-- 项目经验 -->
      <section class="mb-8">
        <h3 class="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">{{ currentLang === 'zh' ? '项目经验' : 'Project Experience' }}</h3>
        <div class="space-y-6">
          <div v-for="(project, index) in resume.projects" :key="index" class="project-item">
            <div class="flex justify-between items-start mb-2">
              <h4 class="text-lg font-medium text-gray-900">{{ project.name }}</h4>
              <span class="text-sm text-gray-500">{{ project.period }}</span>
            </div>
            <p class="text-md font-medium text-gray-700 mb-2">{{ project.role }}</p>
            <ul class="list-disc list-inside text-gray-600 space-y-2">
              <li v-for="(desc, i) in project.description[currentLang]" :key="i">{{ desc }}</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import * as d3 from 'd3'

// 响应式数据
const currentLang = ref('zh')
const radarChart = ref(null)
const barChart = ref(null)

// 简历数据
const resume = {
  name: '张三',
  title: '全栈开发工程师',
  contact: [
    '电话: 138****8888',
    '邮箱: example@example.com',
    '地址: 北京市朝阳区',
    'GitHub: github.com/example'
  ],
  profile: {
    zh: '我是一名拥有5年经验的全栈开发工程师，专注于Web应用开发和系统架构设计。我擅长使用Vue、React、Node.js等技术栈，具有良好的团队协作能力和问题解决能力。',
    en: 'I am a full-stack developer with 5 years of experience, focusing on web application development and system architecture design. I am proficient in using Vue, React, Node.js and other technology stacks, with good team collaboration and problem-solving abilities.'
  },
  workExperience: [
    {
      company: '字节跳动',
      period: '2022-至今',
      position: '高级全栈开发工程师',
      description: {
        zh: [
          '负责公司核心产品的前端开发和后端服务搭建',
          '参与系统架构设计和技术选型',
          '带领团队完成多个重要项目的开发和上线',
          '优化系统性能，提升用户体验'
        ],
        en: [
          'Responsible for front-end development and back-end service construction of the company\'s core products',
          'Participated in system architecture design and technology selection',
          'Led the team to complete the development and launch of multiple important projects',
          'Optimized system performance and improved user experience'
        ]
      }
    },
    {
      company: 'IBM',
      period: '2020-2022',
      position: '软件工程师',
      description: {
        zh: [
          '参与企业级应用的开发和维护',
          '使用Java、Spring Boot等技术栈构建后端服务',
          '与团队协作完成项目需求分析和技术实现',
          '编写技术文档和测试用例'
        ],
        en: [
          'Participated in the development and maintenance of enterprise-level applications',
          'Used Java, Spring Boot and other technology stacks to build back-end services',
          'Collaborated with the team to complete project requirement analysis and technical implementation',
          'Wrote technical documentation and test cases'
        ]
      }
    }
  ],
  education: [
    {
      school: '大连东软信息学院',
      period: '2020-2024',
      major: '计算机科学与技术'
    }
  ],
  projects: [
    {
      name: '企业管理系统',
      period: '2023-2024',
      role: '技术负责人',
      description: {
        zh: [
          '设计并实现了企业管理系统的前端和后端',
          '使用Vue 3 + TypeScript + Node.js技术栈',
          '实现了用户管理、权限控制、数据统计等功能',
          '系统上线后得到客户的一致好评'
        ],
        en: [
          'Designed and implemented the front-end and back-end of the enterprise management system',
          'Used Vue 3 + TypeScript + Node.js technology stack',
          'Implemented user management, permission control, data statistics and other functions',
          'The system received unanimous praise from customers after going online'
        ]
      }
    }
  ]
}

// 语言切换函数
const switchLang = (lang) => {
  currentLang.value = lang
  setTimeout(() => {
    initSkillRadar()
    initSkillBar()
  }, 100)
}

// 技能数据
const skillData = {
  categories: ['前端开发', '后端开发', '系统架构', '数据库', 'DevOps', '项目管理'],
  zh: {
    categories: ['前端开发', '后端开发', '系统架构', '数据库', 'DevOps', '项目管理']
  },
  en: {
    categories: ['Frontend', 'Backend', 'Architecture', 'Database', 'DevOps', 'Project Mgmt']
  },
  values: [85, 80, 75, 70, 65, 70]
}

// 初始化技能雷达图
const initSkillRadar = () => {
  if (!radarChart.value) return

  // 清除现有图表
  d3.select(radarChart.value).selectAll('*').remove()

  const width = 300
  const height = 300
  const radius = Math.min(width, height) / 2 - 10

  const svg = d3.select(radarChart.value)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .append('g')
    .attr('transform', `translate(${width / 2}, ${height / 2})`)

  // 角度计算
  const angleSlice = (Math.PI * 2) / skillData.categories.length

  // 创建多边形点
  const radarData = skillData.categories.map((category, i) => {
    const angle = angleSlice * i - Math.PI / 2
    const value = skillData.values[i]
    const radiusScale = d3.scaleLinear().domain([0, 100]).range([0, radius])
    return {
      category: currentLang === 'zh' ? skillData.zh.categories[i] : skillData.en.categories[i],
      value,
      angle,
      x: radiusScale(value) * Math.cos(angle),
      y: radiusScale(value) * Math.sin(angle)
    }
  })

  // 添加网格线
  const gridLevels = 5
  for (let i = 1; i <= gridLevels; i++) {
    const levelRadius = radius * (i / gridLevels)
    svg.append('circle')
      .attr('r', levelRadius)
      .attr('fill', 'none')
      .attr('stroke', '#e0e0e0')
      .attr('stroke-width', 1)
  }

  // 添加轴线
  skillData.categories.forEach((category, i) => {
    const angle = angleSlice * i - Math.PI / 2
    const endX = radius * Math.cos(angle)
    const endY = radius * Math.sin(angle)
    svg.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', endX)
      .attr('y2', endY)
      .attr('stroke', '#e0e0e0')
      .attr('stroke-width', 1)

    // 添加标签
    const labelX = (radius + 20) * Math.cos(angle)
    const labelY = (radius + 20) * Math.sin(angle)
    svg.append('text')
      .attr('x', labelX)
      .attr('y', labelY)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', '10px')
      .attr('fill', '#666')
      .text(currentLang === 'zh' ? skillData.zh.categories[i] : skillData.en.categories[i])
  })

  // 添加雷达图
  const line = d3.line()
    .x(d => d.x)
    .y(d => d.y)
    .curve(d3.curveLinearClosed)

  svg.append('path')
    .datum(radarData)
    .attr('fill', 'rgba(59, 130, 246, 0.2)')
    .attr('stroke', 'rgb(59, 130, 246)')
    .attr('stroke-width', 2)
    .attr('d', line)

  // 添加数据点
  svg.selectAll('.radar-dot')
    .data(radarData)
    .enter()
    .append('circle')
    .attr('cx', d => d.x)
    .attr('cy', d => d.y)
    .attr('r', 4)
    .attr('fill', 'rgb(59, 130, 246)')
}

// 初始化技能条形图
const initSkillBar = () => {
  if (!barChart.value) return

  // 清除现有图表
  d3.select(barChart.value).selectAll('*').remove()

  const width = 300
  const height = 300
  const margin = { top: 20, right: 20, bottom: 60, left: 40 }
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom

  const svg = d3.select(barChart.value)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .append('g')
    .attr('transform', `translate(${margin.left}, ${margin.top})`)

  // X轴比例尺
  const x = d3.scaleBand()
    .domain(skillData.categories.map((_, i) => currentLang === 'zh' ? skillData.zh.categories[i] : skillData.en.categories[i]))
    .range([0, innerWidth])
    .padding(0.2)

  // Y轴比例尺
  const y = d3.scaleLinear()
    .domain([0, 100])
    .range([innerHeight, 0])

  // 添加X轴
  svg.append('g')
    .attr('transform', `translate(0, ${innerHeight})`)
    .call(d3.axisBottom(x))
    .selectAll('text')
    .attr('transform', 'rotate(-45)')
    .attr('text-anchor', 'end')
    .attr('font-size', '10px')

  // 添加Y轴
  svg.append('g')
    .call(d3.axisLeft(y))

  // 添加条形
  svg.selectAll('.bar')
    .data(skillData.values)
    .enter()
    .append('rect')
    .attr('x', (d, i) => x(currentLang === 'zh' ? skillData.zh.categories[i] : skillData.en.categories[i]))
    .attr('y', d => y(d))
    .attr('width', x.bandwidth())
    .attr('height', d => innerHeight - y(d))
    .attr('fill', 'rgb(59, 130, 246)')

  // 添加数据标签
  svg.selectAll('.bar-label')
    .data(skillData.values)
    .enter()
    .append('text')
    .attr('x', (d, i) => x(currentLang === 'zh' ? skillData.zh.categories[i] : skillData.en.categories[i]) + x.bandwidth() / 2)
    .attr('y', d => y(d) - 5)
    .attr('text-anchor', 'middle')
    .attr('font-size', '10px')
    .attr('fill', '#666')
    .text(d => d + '%')
}

// 生命周期钩子
onMounted(() => {
  initSkillRadar()
  initSkillBar()
})

// 监听语言变化
watch(currentLang, () => {
  initSkillRadar()
  initSkillBar()
})
</script>

<style scoped>
.language-switch {
  position: sticky;
  top: 0;
  z-index: 10;
}

.language-btn {
  transition: all 0.3s ease;
}

.language-btn:hover {
  opacity: 0.8;
}

.job-item,
.project-item {
  transition: all 0.3s ease;
}

.job-item:hover,
.project-item:hover {
  background-color: rgba(59, 130, 246, 0.05);
  padding: 10px;
  border-radius: 5px;
}

.skill-radar,
.skill-bar {
  transition: all 0.3s ease;
}

.skill-radar:hover,
.skill-bar:hover {
  background-color: rgba(59, 130, 246, 0.05);
  padding: 10px;
  border-radius: 5px;
}
</style>