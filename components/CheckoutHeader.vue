<template>
  <div>
    <div id="carrinho-vazio" v-if="cart.totalItems === 0">
      <h2 class="text-white">Carrinho vazio</h2>
    </div>
    <div class="flex flex-col" v-else>
      <div class="flex flex-row items-center mx-auto">
        <div class="-mb-36" id="acesso-cart">
          <div id="acesso-cart-icone" class="cursor-pointer" @click.prevent="alternarCarrinho">
            <svg class="w-10 h-10 fill-current text-teal-500" viewBox="0 0 576 512">
              <path
                  d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/>
            </svg>
          </div>
          <div id="acesso-cart-quantidade"
               class="relative text-center font-bold z-0 -mt-4 w-6 h-6 rounded-xl bg-red-600 text-white uppercase text-sm">
            <span v-text="cart.quantidadeTotal || 0"></span>
          </div>
        </div>
        <div id="principal-produto">
          <img class="shadow border object-scale-down rounded h-64 w-64 m-5" :src="cart.primeiroItem?.images[0]" :alt="cart.primeiroItem?.name"/>
        </div>
        <div id="quantidade-principal-produto"
             class="-mb-36 flex flex-row items-center -ml-5">
          <div class="p-4 bg-slate-900 rounded flex flex-row">
          <span class="align-middle mr-1 px-4 py-2 bg-gray-700 rounded text-white font-bold"
                v-text="cart.primeiroItem?.quantity || 0"></span>
            <div>
              <BotaoMaisMenos class="mb-1" @clicked="adicionarQuantidade()"/>
              <BotaoRemoverItem @clicked="removerQuantidade()"/>
            </div>
          </div>
          <span class="ml-2 cursor-pointer">
            <a title="Apagar item" @click.prevent="removePrimeiroItem()" href="#">
              <svg class="w-8 h-8 p-1 text-red-600 fill-current font-bold" viewBox="0 0 448 512">
                <path
                    d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"/>
              </svg>
            </a>
          </span>
        </div>
      </div>
      <div id="principal-produto-titulo" class="text-2xl text-center text-white"
           v-text="cart.primeiroItem?.name"></div>
      <div v-if="carrinhoAberto" id="carrinho">
        <div
            class="item-carrinho items-center mt-3 grid grid-cols-9"
            v-for="item in cart.items">
          <div class="col-span-8 overflow-hidden shadow grid grid-cols-6 bg-gray-700 px-3 py-4 rounded-xl border-gray-600 first:mt-0 mt-2">
            <div class="col-span-4 flex-row flex items-center border-gray-700 border-r-2 pr-2">
              <img class="item-carrinho-image w-16 h-16 rounded shadow" :src="item.images[0]" :alt="item.name"/>
              <div class="flex flex-col text-left pl-3">
                <span class="item-carrinho-name uppercase text-xs font-bold" v-text="item.name"></span>
                <span class="item-carrinho-extra mt-2 text-xs" v-text="item.extra_info"></span>
              </div>
            </div>
            <div
                class="item-carrinho-quantity px-2 border-gray-700 border-r-2 flex flex-row items-center justify-center">
              <ItemCarrinhoQuantidade
                  :item="item"
                  @added="adicionarQuantidadeAvulso(item)" @subtracted="removerQuantidadeAvulso(item)"/>
            </div>
            <div class="item-carrinho-price flex flex-row items-center justify-start pl-4">
              <span class="text-xs uppercase font-bold">Preço:&nbsp;</span>
              <span class="text-xs uppercase font-bold text-green-600" v-text="item.price*item.quantity"></span>
            </div>
          </div>
          <div class="action ml-3">
            <a title="Apagar item" @click.prevent="removeItem(item)" href="#">
              <svg class="w-8 h-8 p-1 text-red-600 fill-current font-bold" viewBox="0 0 448 512">
                <path
                    d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>

import {cartStore} from "../store/cart.js";
import BotaoMaisMenos from "./BotaoMaisMenos.vue";
import BotaoRemoverItem from "./BotaoRemoverItem.vue";
import {ref, watch, defineEmits} from "vue";
import ItemCarrinhoQuantidade from "./ItemCarrinhoQuantidade.vue";

const emit = defineEmits(['aberto'])

const cart = cartStore();

const carrinhoAberto = ref(false);

const alternarCarrinho = () => {
  carrinhoAberto.value = !carrinhoAberto.value;
}

const adicionarQuantidadeAvulso = (item) => {
  const items = cart.items
  const indexItem = items.indexOf(item)
  cart.adicionarQuantidade(items[indexItem])
}

const removerQuantidadeAvulso = (item) => {
  const items = cart.items
  const indexItem = items.indexOf(item)
  cart.removerQuantidade(items[indexItem])
}

const adicionarQuantidade = async () => {
  await cart.adicionarQuantidadePrimeiroItem()
}

const removerQuantidade = async () => {
  await cart.removerQuantidadePrimeiroItem()
}

const removePrimeiroItem = async () => {
  await cart.removeItem(0)
}

const removeItem = async (item) => {
  const indexItem = cart.items.indexOf(item)
  await cart.removeItem(indexItem);
}

// watch on carrinhoAberto
watch(carrinhoAberto, (newValue) => {
  emit('aberto', newValue)
})

</script>