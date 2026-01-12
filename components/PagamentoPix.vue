<template>
  <div class="text-center">
    <div v-if="pagamentoConcluido">
      <h3>Pagamento pix feito com sucesso</h3>
      <span class="h-48 w-48 block">
          <svg viewBox="0 0 448 512">
            <path
                d="M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"/>
          </svg>
        </span>
    </div>
    <div v-else>
      <h2 class="uppercase font-bold text-xl">Pix</h2>
      <h4>Tempo restante para pagamento:
        <contadorRegressivo
            class="mt-6"
            :minuto-inicial="5"
            @tempoEsgotado="handleTempoEsgotado"/>
      </h4>
      <div v-if="!tempoEsgotado">
        <img class="h-64 w-64 mx-auto my-4" :src="qrCodeImage" alt="QR Code"/>
        <h4 class="text-xs uppercase font-bold text-green-400">Escaneie o código com seu celular</h4>
        <div class="flex flex-row justify-center align-middle mt-5">
          <input
              class="bg-gray-50 text-gray-400 border border-gray-300 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              type="text" name="chave-pix" placeholder="Chave Pix" id="chave-pix"
              :value="pagamento?.meta?.qr_code"/>
          <div id="copy-button" class="">
            <button class="ml-1 bg-fuchsia-500 text-white py-2.5 px-4 rounded-md text-sm"
                    type="button"
                    data-tooltip-target="tooltip-copiar-pix" data-tooltip-trigger="click"
                    @click="copy">
              <svg class="fill-current w-4 h-5" viewBox="0 0 448 512">
                <path
                    d="M208 0H332.1c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9V336c0 26.5-21.5 48-48 48H208c-26.5 0-48-21.5-48-48V48c0-26.5 21.5-48 48-48zM48 128h80v64H64V448H256V416h64v48c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V176c0-26.5 21.5-48 48-48z"/>
              </svg>
            </button>
            <div id="tooltip-copiar-pix" role="tooltip"
                 class="absolute z-10 invisible inline-block px-3 py-2 text-sm font-medium text-white transition-opacity duration-300 bg-gray-900 rounded-lg shadow-sm opacity-0 tooltip dark:bg-gray-700">
              Copiado!
              <div class="tooltip-arrow" data-popper-arrow></div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="text-red-500 mt-8">
        <p>Tempo esgotado, por favor, tente novamente</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import useClipboard from "vue-clipboard3";
import {onMounted, ref, watch, computed} from "vue";
import {cartStore} from "../store/cart.js";
import ContadorRegressivo from "./ContadorRegressivo.vue";
import {initFlowbite} from "flowbite";
import qrcode from "../assets/qrcode.svg";

const imageUrl = qrcode;

const cart = cartStore()
const {toClipboard} = useClipboard()

onMounted(() => {
  initFlowbite()
  cart.verificarPagamentoPix()
})

const copy = async () => {
  await toClipboard(cart.codigoPix)
}

const pagamento = ref(null)
const pagamentoConcluido = ref(false)
const tempoEsgotado = ref(false)

watch(() => cart.pagamento, (value) => {
  if (value && typeof value === 'object' && value?.tipo_pagamento?.id === 'pix') {
    pagamento.value = value;
  }
})

const qrCodeImage = computed(() => {
  return `data:image/png;base64, ${pagamento.value?.meta?.qr_code_base64 || ''}`
})

const handleTempoEsgotado = () => {
  if (!pagamentoConcluido.value) {
    cart.interromper_verificacao_pagamento = true
    tempoEsgotado.value = true
  }
}

watch(() => cart.pagamento_concluido_status, (status) => {
  if (status === 'approved') {
    pagamentoConcluido.value = true
  }
})

</script>