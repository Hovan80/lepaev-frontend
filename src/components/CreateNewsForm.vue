<template>
  <div class="card animate-fade-in mb-6">
    <div class="card-body">
      <h2 class="text-xl font-semibold mb-4">Создать новость</h2>
      
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div class="form-group">
          <label for="username" class="form-label">Ваш ник</label>
          <input
            id="username"
            v-model="formData.username"
            type="text"
            placeholder="Введите ваш никнейм"
            maxlength="50"
            :disabled="isSubmitting"
            class="form-input"
            @input="clearError"
          />
          <div class="text-sm text-gray-500 mt-1 text-right">
            {{ formData.username.length }}/50
          </div>
        </div>
        
        <div class="form-group">
          <label for="content" class="form-label">Текст новости</label>
          <textarea
            id="content"
            v-model="formData.content"
            placeholder="О чем вы хотите рассказать?"
            rows="3"
            maxlength="500"
            :disabled="isSubmitting"
            class="form-textarea"
            @input="clearError"
          ></textarea>
          <div class="text-sm text-gray-500 mt-1 text-right">
            {{ formData.content.length }}/500
          </div>
        </div>
        
        <div v-if="error" class="alert alert-error">
          {{ error }}
        </div>
        
        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="isSubmitting || !isFormValid"
            class="btn btn-primary flex items-center space-x-2"
          >
            <span v-if="isSubmitting" class="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
            <span>{{ isSubmitting ? 'Отправка...' : 'Опубликовать' }}</span>
            <svg v-if="!isSubmitting" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
            </svg>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import type { CreateNewsDto } from '../types/news';

interface Props {
  onSubmit: (data: CreateNewsDto) => Promise<void>;
}

const props = defineProps<Props>();

const formData = reactive<CreateNewsDto>({
  username: '',
  content: '',
});

const error = ref('');
const isSubmitting = ref(false);

const isFormValid = computed(() => {
  return formData.username.trim().length > 0 && 
         formData.content.trim().length > 0 &&
         formData.username.length <= 50 &&
         formData.content.length <= 500;
});

const clearError = () => {
  error.value = '';
};

const handleSubmit = async () => {
  if (!formData.username.trim() || !formData.content.trim()) {
    error.value = 'Все поля обязательны для заполнения';
    return;
  }

  if (formData.username.length > 50) {
    error.value = 'Имя пользователя не должно превышать 50 символов';
    return;
  }

  if (formData.content.length > 500) {
    error.value = 'Текст новости не должен превышать 500 символов';
    return;
  }

  isSubmitting.value = true;
  try {
    await props.onSubmit(formData);
    formData.username = '';
    formData.content = '';
    error.value = '';
  } catch (err) {
    error.value = 'Ошибка при создании новости';
    console.error(err);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.justify-end {
  justify-content: flex-end;
}

.justify-between {
  justify-content: space-between;
}

.space-x-2 > * + * {
  margin-left: 0.5rem;
}

.space-y-4 > * + * {
  margin-top: 1rem;
}
</style>