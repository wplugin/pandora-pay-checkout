<template>
  <div class="flex flex-col content-start">
    <div v-if="empty" class="bg-primary-900 text-white rounded-xl mt-2 py-3 px-5 flex flex-row items-center font-bold">
      Nenhum endereço encontrado
    </div>
    <div v-if="error" class="bg-primary-900 text-white rounded-xl mt-2 py-3 px-5 flex flex-row items-center font-bold">
      Erro ao buscar opções de frete
      <a class="ml-auto text-blue-500 underline text-sm"
         href="#" @click.prevent="carregarNovamente">Tentar novamente?</a>
    </div>
    <div v-if="loading" class="bg-primary-900 text-white rounded-xl mt-2 py-3 px-5 flex flex-row items-center font-bold">
      Procurando opções de frete...
    </div>
    <div class="bg-primary-900 text-white rounded-xl mt-2 py-3 px-5 flex flex-row items-center"
         v-if="!error && !empty && !loading " v-for="opcao in opcoes" :key="opcao.id">
      <input type="radio" :id="opcao.id" :value="opcao" v-model="opcaoFreteSelecionada"/>
      <div class="flex flex-col text-left ml-3">
        <label class="font-bold"
               :for="opcao.id" v-text="opcao.title"></label>
        <small class="text-xs"
               v-text="opcao.estimate"></small>
      </div>
    </div>
  </div>
</template>
<script setup>

import {ref, watch} from "vue";

const emit = defineEmits(['escolhido', 'novamente'])

const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  empty: {
    type: Boolean,
    default: false
  },
  error: {
    type: Boolean,
    default: false
  },
  opcoes: {
    type: Array,
    required: true
  }
})

const opcaoFreteSelecionada = ref(null)

const carregarNovamente = () => {
  emit('novamente');
};

watch(opcaoFreteSelecionada, (novo, antigo) => {
  emit('escolhido', novo)
})

// preciso emitir um evento para o componente pai
</script>