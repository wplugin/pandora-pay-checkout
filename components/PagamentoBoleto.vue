<template>
  <div>
    <h2 class="text-white text-xl">Boleto</h2>
    <div class="mt-4 text-red-500"
         v-if="cart.erroPagamento" v-text="cart.erroPagamentoMessage">
    </div>
    <div v-else>
      <p class="text-white">Para pagar com boleto, clique no botão abaixo</p>
      <div class="flex flex-col justify-center align-middle">
        <div class="flex flex-row justify-center align-middle">
          <input
              class="mt-3 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              type="text" name="chave-pix" placeholder="Chave Pix" id="chave-pix"
              :value="pagamento?.meta?.barcode"/>
          <div id="copy-button" class="ml-1 mt-3">
            <button class="bg-fuchsia-500 text-white py-2.5 px-4 rounded-md text-sm"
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
      <div class="flex">
        <p class="mt-2 text-white">Ou, se preferir clique imprima o boleto. <a :href="pagamento?.meta?.barcode_link"
                                                                              class="text-blue-400 underline"
                                                                              target="_blank" title="link para boleto">[ir
          para o boleto]</a></p>
      </div>
    </div>
  </div>
</template>
<script setup>
import useClipboard from "vue-clipboard3";
import {onMounted, ref, watch} from "vue";
import {cartStore} from "../store/cart.js";
import {initFlowbite} from "flowbite";

const cart = cartStore()
const {toClipboard} = useClipboard()

onMounted(() => {
  initFlowbite()
})

const copy = async () => {
  await toClipboard(cart.codigoPix)
}

const pagamento = ref(null)
watch(() => cart.pagamento, (value) => {
  if (value && typeof value === 'object' && value?.tipo_pagamento?.id === 'boleto') {
    pagamento.value = value;
  }
})
</script>