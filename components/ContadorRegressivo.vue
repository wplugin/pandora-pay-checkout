<template>
  <div class="flex items-center justify-center">
    <div class="flex items-center justify-center">
      <div class="text-2xl font-bold text-white bg-black rounded-lg p-2">
        {{ minutosZeroEsquerda }}:{{ segundosZeroEsquerda }}
      </div>
    </div>
  </div>
</template>
<script setup>

import {computed, ref} from "vue";

const emit = defineEmits(['tempoEsgotado'])

const props = defineProps({
  minutoInicial: {
    type: Number,
    required: true
  },
  iniciarAutomaticamente: {
    type: Boolean,
    default: true
  }
})

const minutos = ref(props.minutoInicial)
const segundos = ref(0)

const minutosZeroEsquerda = computed(() => minutos.value.toString().padStart(2, '0'))
const segundosZeroEsquerda = computed(() => segundos.value.toString().padStart(2, '0'))

let interval = null
// iniciar o contador
const iniciarContador = () => {
  interval = setInterval(() => {
    if (segundos.value === 0) {
      segundos.value = 59
      minutos.value--
    } else {
      segundos.value--
    }
    if (minutos.value === 0 && segundos.value === 0) {
      clearInterval(interval)
      emit('tempoEsgotado')
    }
  }, 1000)
}
if(props.iniciarAutomaticamente) {
  iniciarContador()
}

</script>