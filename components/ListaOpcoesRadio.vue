<template>
  <div class="grid"
       :class="[estilo === 'lateral' ? 'justify-stretch gap-2' : 'content-start', gridCols]">
    <div class="bg-primary-900 rounded-xl mt-2 py-3 px-5 flex flex-row items-center"
         v-for="opcao in opcoes" :key="opcao.id">
      <input :name="props.alias" type="radio"
             :id="opcao.id" :value="opcao" :disabled="desativado"
             v-model="opcaoSelecionada"
      />
      <div class="flex flex-col text-left ml-3">
        <label class="font-bold uppercase text-white"
               :for="opcao.id" v-text="opcao.title"></label>
        <small class="text-xs"
               v-if="opcao.meta" v-text="opcao.meta"></small>
      </div>
    </div>
  </div>
</template>
<script setup>

import {computed, ref, watch} from "vue";

const emit = defineEmits(['escolhido'])

const props = defineProps({
  estilo: {
    type: String,
    required: false,
    default: 'lateral'
  },
  opcoes: {
    type: Array,
    required: true
  },
  alias: {
    type: String,
    required: true
  },
  default: {
    type: Object,
    required: false,
    default: null
  },
  desativado: {
    type: Boolean,
    required: false,
    default: false
  }
})

const opcaoSelecionada = ref(null)
if (props.default) {
  opcaoSelecionada.value = props.default
  emit('escolhido', props.default)
}

const gridCols = computed(() => {
  const cols_quant = props.opcoes.length || 1
  // retorna o estilo grid-cols-2, grid-cols-3, etc dependendo da quantidade de opções
  return `grid-cols-${cols_quant}`
})

watch(opcaoSelecionada, (novo, antigo) => {
  emit('escolhido', novo)
})

// preciso emitir um evento para o componente pai
</script>