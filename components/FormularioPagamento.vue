<template>
  <div>
    <ListaOpcoesRadio id="fp-tipo-pagamento" alias="tipo_pagamento"
                      class="mb-5"
      :opcoes="[
        {id: 'pix', title: 'Pix'},
        {id: 'boleto', title: 'Boleto'},
        {id: 'cartao', title: 'Cartão de Crédito'}
      ]"
      :desativado="cart.etapa_checkout !== 'pagamento' && cart.liberar_opcoes_pagamento === false"
      v-if="'comprador' === cart.etapa_checkout || 'pagamento' === cart.etapa_checkout"
      @escolhido="escolhido"/>
    <div id="formas-pagamento" class="py-6" v-if="'pagamento' === cart.etapa_checkout">
      <pagamento-pix v-if="tipo_pagamento?.id === 'pix'"/>
      <pagamento-boleto v-if="tipo_pagamento?.id === 'boleto'"/>
      <pagamento-cartao v-if="tipo_pagamento?.id === 'cartao'"
       :parcelas-maximas="10"/>
    </div>
  </div>
</template>
<script setup>
import useClipboard from "vue-clipboard3";
import ListaOpcoesRadio from "./ListaOpcoesRadio.vue";
import {onMounted, ref} from "vue";
import {cartStore} from "../store/cart.js";
import {initFlowbite} from "flowbite";
import PagamentoPix from "./PagamentoPix.vue";
import PagamentoBoleto from "./PagamentoBoleto.vue";
import PagamentoCartao from "./PagamentoCartao.vue";

const emit = defineEmits(['escolhido'])

const cart = cartStore()
const {toClipboard} = useClipboard()

onMounted(() => {
  initFlowbite()
})

const tipo_pagamento = ref(null)
const escolhido = async (tipo) => {
  cart.interromper_verificacao_pagamento = true
  emit('escolhido', 'pagamento')
  setTimeout(async () => {
    tipo_pagamento.value = tipo
    const payment_details = await cart.iniciarMeioPagamento(tipo)
  }, 2000)
}

const copy = async () => {
  await toClipboard(cart.codigoPix)
}
</script>