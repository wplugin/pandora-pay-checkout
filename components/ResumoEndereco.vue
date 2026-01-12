<template>
  <div>
    <div id="endereco-resumo"
         class="text-left text-sm font-bold text-white grid grid-cols-12"
         v-if="!abrirFormularioCompleto">
      <div id="resumo" class="flex flex-col rounded-l-xl bg-primary-800 col-span-9 px-5 py-5">
        <span class="" v-text="cart.endereco_entrega.rua"></span>
        <span
            v-text="cart.endereco_entrega.bairro + ' - ' +
            cart.endereco_entrega.cidade + ' / ' +
            cart.endereco_entrega.uf"></span>
      </div>
      <div class="bg-primary-800 text-center flex items-center col-span-2">
        <a href="#" class="underline text-yellow-300 mx-auto"
           @click.prevent="abrirFormularioAlteracao()">Alterar</a>
      </div>
      <div class="bg-primary-900 rounded-r-xl flex items-center">
        <a href="#" class="underline text-black mx-auto"
           @click.prevent="abrirFormularioNovo()">
          <svg viewBox="0 0 448 512" class="fill-current text-white h-4">
            <path
                d="M256 80c0-17.7-14.3-32-32-32s-32 14.3-32 32V224H48c-17.7 0-32 14.3-32 32s14.3 32 32 32H192V432c0 17.7 14.3 32 32 32s32-14.3 32-32V288H400c17.7 0 32-14.3 32-32s-14.3-32-32-32H256V80z"/>
          </svg>
        </a>
      </div>
    </div>
    <div v-else id="endereco-formulario-completo">
      <form action="" method="post" id="efc-form" @submit="salvarEndereco()">
        <label for="efc-rua">
          <input class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                 id="efc-rua" type="text" placeholder="Rua"
                 v-model="endereco.rua"/>
        </label>
        <div class="grid grid-cols-3 gap-2">
          <label for="efc-bairro" class="col-span-3">
            <input class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                   id="efc-bairro" type="text" placeholder="Bairro"
                   v-model="endereco.bairro"/>
          </label>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <label for="efc-cidade" class="col-span-2">
            <input class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                   id="efc-cidade" type="text" placeholder="Cidade"
                   v-model="endereco.cidade"/>
          </label>
          <label for="efc-estado">
            <input class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                   id="efc-estado" type="text" placeholder="Estado"
                   v-model="endereco.uf"/>
          </label>
        </div>
        <input class="cursor-pointer mt-5 w-full rounded-md py-2.5 px-4 border text-sm outline-[#007bff] bg-fuchsia-500 text-white"
            type="submit" value="Salvar alterações" id="efc-salvar"/>
      </form>
    </div>
  </div>
</template>
<script setup>
import {cartStore} from "../store/cart.js";
import {ref} from "vue";

const emit = defineEmits(['alterar'])

const cart = cartStore()

const endereco = ref({...cart.endereco_entrega});
const abrirFormularioCompleto = ref(false)
const alterarEndereco = ref(false)

const abrirFormularioAlteracao = () => {
  abrirFormularioCompleto.value = true;
  alterarEndereco.value = true;
  endereco.value = {...cart.endereco_entrega}
  emit('alterar')
}

const abrirFormularioNovo = () => {
  abrirFormularioCompleto.value = true;
  alterarEndereco.value = false;
  endereco.value = {}
  emit('alterar')
}

const salvarEndereco = async () => {
  await cart.updateDeliveryAdress(endereco.value)
  // Fechar o formulário
  abrirFormularioCompleto.value = false;
  emit('alterar')
}

</script>