<template>
  <div class="card animate-slide-up mb-4">
    <div class="card-body">
      <div class="flex items-start justify-between mb-4">
        <div class="flex items-center space-x-3">
          <div class="avatar">
            {{ news.username.charAt(0).toUpperCase() }}
          </div>
          <div>
            <h3 class="font-semibold text-gray-800">{{ news.username }}</h3>
            <p class="text-sm text-gray-500">{{ formatDate(news.createdAt) }}</p>
          </div>
        </div>
        <button
          @click="handleDelete"
          class="text-gray-400 hover:text-error transition-colors p-1 rounded-full hover:bg-gray-100"
          title="Удалить новость"
          aria-label="Удалить новость"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </div>
      
      <div class="bg-gray-50 rounded-lg p-4 mb-4">
        <p class="text-gray-700 whitespace-pre-wrap">{{ news.content }}</p>
      </div>
      
      <div class="flex items-center text-sm text-gray-500">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <span>Создано {{ formatRelativeTime(news.createdAt) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NewsItem } from '../types/news';

interface Props {
  news: NewsItem;
  onDelete: (id: number) => void;
}

const props = defineProps<Props>();

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'только что';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} ${getRussianNoun(minutes, 'минуту', 'минуты', 'минут')} назад`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} ${getRussianNoun(hours, 'час', 'часа', 'часов')} назад`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ${getRussianNoun(days, 'день', 'дня', 'дней')} назад`;
  }
};

const getRussianNoun = (number: number, one: string, two: string, five: string) => {
  const n = Math.abs(number) % 100;
  const n1 = n % 10;
  
  if (n > 10 && n < 20) return five;
  if (n1 > 1 && n1 < 5) return two;
  if (n1 === 1) return one;
  return five;
};

const handleDelete = () => {
  if (confirm('Вы уверены, что хотите удалить эту новость?')) {
    props.onDelete(props.news.id);
  }
};
</script>

<style scoped>
.transition-colors {
  transition: color var(--transition-fast), background-color var(--transition-fast);
}

.flex {
  display: flex;
}

.items-start {
  align-items: flex-start;
}

.items-center {
  align-items: center;
}

.justify-between {
  justify-content: space-between;
}

.space-x-3 > * + * {
  margin-left: 0.75rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mr-2 {
  margin-right: 0.5rem;
}

.p-1 {
  padding: 0.25rem;
}

.rounded-full {
  border-radius: 9999px;
}

.hover\:bg-gray-100:hover {
  background-color: var(--color-gray-100);
}

.hover\:text-error:hover {
  color: var(--color-error);
}

.whitespace-pre-wrap {
  white-space: pre-wrap;
}

.w-4{
    width: 16px;
}
.w-5{
    width: 20px;
}
.h-4{
    height: 16px;
}
.h-5{
    height: 20px;
}
</style>