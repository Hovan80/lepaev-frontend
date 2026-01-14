<template>
  <div class="app">
    <!-- Шапка -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <div class="header-text">
            <h1 class="header-title">Новостная лента</h1>
            <p class="header-subtitle">Поделитесь своими мыслями с миром</p>
          </div>
          <div class="header-stats">
            <span class="stat-count">{{ news.length }}</span>
            <span class="stat-label">новостей</span>
          </div>
        </div>
      </div>
    </header>

    <!-- Основной контент -->
    <main class="main">
      <div class="container">
        <div class="content-wrapper">
          <!-- Форма создания новости -->
          <CreateNewsForm 
            v-if="!loading"
            :on-submit="handleCreateNews" 
          />

          <!-- Заголовок ленты -->
          <div class="feed-header">
            <h2 class="feed-title">Последние новости</h2>
            <button
              v-if="!loading && news.length > 0"
              @click="fetchNews"
              class="btn btn-secondary refresh-btn"
              :disabled="refreshing"
            >
              <span v-if="refreshing" class="spinner"></span>
              <svg v-else class="refresh-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              <span>{{ refreshing ? 'Обновление...' : 'Обновить' }}</span>
            </button>
          </div>

          <!-- Состояние загрузки -->
          <div v-if="loading" class="loading-state">
            <div class="spinner-large"></div>
            <p class="loading-text">Загружаем новости...</p>
          </div>

          <!-- Сообщение об ошибке -->
          <div v-else-if="error" class="error-state">
            <div class="error-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="error-content">
              <h3 class="error-title">Ошибка</h3>
              <p class="error-message">{{ error }}</p>
              <button @click="fetchNews" class="btn btn-secondary mt-4">
                Попробовать снова
              </button>
            </div>
          </div>

          <!-- Пустая лента -->
          <div v-else-if="news.length === 0" class="empty-state">
            <div class="empty-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path>
              </svg>
            </div>
            <h3 class="empty-title">Пока нет новостей</h3>
            <p class="empty-message">Будьте первым, кто поделится новостью!</p>
          </div>

          <!-- Список новостей -->
          <div v-else class="news-list">
            <NewsCard
              v-for="item in news"
              :key="item.id"
              :news="item"
              :on-delete="handleDeleteNews"
            />
          </div>

          <!-- Пагинация/информация -->
          <div v-if="!loading && news.length > 0" class="feed-info">
            <p class="info-text">
              Показано <span class="info-count">{{ news.length }}</span> новостей
            </p>
            <p class="info-note">
              Новости автоматически обновляются
            </p>
          </div>
        </div>
      </div>
    </main>

    <!-- Подвал -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <p class="footer-text">
            Новостная лента © {{ currentYear }}
          </p>
          <p class="footer-note">
            API работает на порту 3001
          </p>
        </div>
      </div>
    </footer>

    <!-- Уведомление об успехе -->
    <div v-if="showSuccess" class="notification success-notification">
      <div class="notification-content">
        <svg class="notification-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
        <p class="notification-message">Новость успешно создана!</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import CreateNewsForm from './components/CreateNewsForm.vue';
import NewsCard from './components/NewsCard.vue';
import { newsApi } from './services/newsApi';
import type { NewsItem, CreateNewsDto } from './types/news';

const news = ref<NewsItem[]>([]);
const loading = ref(true);
const refreshing = ref(false);
const error = ref('');
const showSuccess = ref(false);

const currentYear = computed(() => new Date().getFullYear());

const fetchNews = async () => {
  try {
    if (!loading.value) refreshing.value = true;
    const data = await newsApi.getAllNews();
    news.value = data;
    error.value = '';
  } catch (err) {
    error.value = 'Ошибка при загрузке новостей';
    console.error(err);
  } finally {
    loading.value = false;
    refreshing.value = false;
  }
};

const handleCreateNews = async (data: CreateNewsDto) => {
  try {
    await newsApi.createNews(data);
    await fetchNews();
    
    // Показать уведомление об успехе
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (err) {
    throw err;
  }
};

const handleDeleteNews = async (id: number) => {
  try {
    await newsApi.deleteNews(id);
    news.value = news.value.filter(item => item.id !== id);
  } catch (err) {
    error.value = 'Ошибка при удалении новости';
    console.error(err);
  }
};

onMounted(() => {
  fetchNews();
});
</script>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Шапка */
.header {
  background-color: var(--color-white);
  box-shadow: var(--shadow-sm);
  padding: 1.5rem 0;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

@media (min-width: 768px) {
  .header-content {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.header-text {
  flex: 1;
}

.header-title {
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--color-gray-900);
  margin-bottom: 0.25rem;
}

.header-subtitle {
  color: var(--color-gray-600);
  font-size: 0.875rem;
}

.header-stats {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.stat-count {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary);
}

.stat-label {
  color: var(--color-gray-500);
  font-size: 0.875rem;
}

/* Основной контент */
.main {
  flex: 1;
  padding: 2rem 0;
}

.content-wrapper {
  max-width: 48rem;
  margin: 0 auto;
}

.feed-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.feed-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-gray-900);
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.refresh-icon {
  width: 1rem;
  height: 1rem;
}

/* Состояния */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 0;
}

.spinner-large {
  width: 3rem;
  height: 3rem;
  border: 3px solid var(--color-gray-200);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

.loading-text {
  color: var(--color-gray-600);
}

.error-state {
  background-color: var(--color-error-bg);
  border: 1px solid #fecaca;
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  display: flex;
  gap: 1rem;
}

.error-icon {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  color: var(--color-error);
}

.error-content {
  flex: 1;
}

.error-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #991b1b;
  margin-bottom: 0.25rem;
}

.error-message {
  font-size: 0.875rem;
  color: #991b1b;
}

.empty-state {
  text-align: center;
  padding: 3rem 0;
}

.empty-icon {
  width: 6rem;
  height: 6rem;
  color: var(--color-gray-300);
  margin: 0 auto 1rem;
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-gray-900);
  margin-bottom: 0.5rem;
}

.empty-message {
  color: var(--color-gray-600);
}

/* Список новостей */
.news-list {
  margin-bottom: 2rem;
}

/* Информация о ленте */
.feed-info {
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-gray-200);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

@media (min-width: 768px) {
  .feed-info {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.info-text {
  font-size: 0.875rem;
  color: var(--color-gray-600);
}

.info-count {
  font-weight: 600;
  color: var(--color-gray-700);
}

.info-note {
  font-size: 0.875rem;
  color: var(--color-gray-500);
}

/* Подвал */
.footer {
  margin-top: auto;
  padding: 1.5rem 0;
  border-top: 1px solid var(--color-gray-200);
}

.footer-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

@media (min-width: 768px) {
  .footer-content {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.footer-text {
  font-size: 0.875rem;
  color: var(--color-gray-600);
}

.footer-note {
  font-size: 0.875rem;
  color: var(--color-gray-500);
}

/* Уведомление */
.notification {
  position: fixed;
  bottom: 1rem;
  right: 1rem;
  animation: fadeIn 0.5s ease-in-out;
}

.success-notification {
  background-color: #d1fae5;
  border: 1px solid #a7f3d0;
  border-radius: var(--radius-lg);
  padding: 1rem;
  box-shadow: var(--shadow-lg);
}

.notification-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.notification-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: #059669;
  flex-shrink: 0;
}

.notification-message {
  font-size: 0.875rem;
  font-weight: 500;
  color: #065f46;
}

/* Спиннер */
.spinner {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid var(--color-gray-300);
  border-top-color: var(--color-gray-600);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* Анимация spin из глобальных стилей используется здесь */
</style>