<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow">
      <div class="container mx-auto px-4 py-6">
        <h1 class="text-3xl font-bold text-gray-900">个人简历</h1>
      </div>
    </header>
    <main class="container mx-auto px-4 py-8">
      <ResumePage />
    </main>
  </div>
</template>

<script setup>
import ResumePage from './components/ResumePage.vue'
</script>

<style>
@tailwind base;
@tailwind components;
@tailwind utilities;
</style>