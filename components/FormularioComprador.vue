<template>
  <div>
    <div id="comprador-formulario-completo">
      <form id="fc-form" action="" method="post">
        <div id="fc-tipo-pessoa">
          <ListaOpcoesRadio
              :estilo="vertical"
              :alias="tipo_pessoa"
              :default="cart.dados_comprador.tipo_pessoa"
              :opcoes="[
                {id: 'pf', title: 'Pessoa Física'},
                {id: 'pj', title: 'Pessoa Jurídica'}
              ]"
              @escolhido="tipoPessoaSelecionada"/>
        </div>
        <label for="fc-nome">
          <input id="fc-nome" type="text" :placeholder="(dados_comprador.tipo_pessoa.id === 'pf') ? 'Nome' : 'Razão Social'"
                 class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                 v-model="dados_comprador.nome"/>
        </label>
        <label for="fc-sobrenome">
          <input id="fc-sobrenome" type="text" :placeholder="(dados_comprador.tipo_pessoa.id === 'pf') ? 'Sobrenome' : 'Nome Fantasia'"
                 class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                 v-model="dados_comprador.sobrenome"/>
        </label>
        <label for="fc-email">
          <input id="fc-email" type="text" placeholder="Email"
                 class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                 v-model="dados_comprador.email"/>
        </label>
        <div class="grid grid-cols-2 gap-2">
          <label for="fc-telefone">
            <input id="fc-telefone" type="text" placeholder="Telefone" autocomplete="tel"
                   class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                   v-model="dados_comprador.telefone" v-maska data-maska="['(##) #####-####', '(##) ####-####']"/>
          </label>
          <div class="">
            <label for="fc-cpf">
              <input id="fc-cpf" type="text" placeholder="CPF"
                     class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                     v-if="dados_comprador.tipo_pessoa?.id === 'pf'" v-model="dados_comprador.cpf"
                     v-maska data-maska="['###.###.###-##']"
                     @blur="salvarDadosComprador()" autocomplete="off"/>
            </label>
            <label for="fc-cnpj">
              <input id="fc-cnpj" type="text" placeholder="CNPJ"
                     class="mt-5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                     v-if="dados_comprador.tipo_pessoa?.id === 'pj'" v-model="dados_comprador.cnpj"
                     v-maska data-maska="['##.###.###/####-##']"
                     @input="salvarDadosComprador()" autocomplete="off"/>
            </label>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>
<script setup>
import {computed, ref} from "vue";
import {cartStore} from "../store/cart.js";
import {vMaska} from "maska"
import ListaOpcoesRadio from "./ListaOpcoesRadio.vue";

const emit = defineEmits(['concluir'])
const cart = cartStore()

const dados_comprador = ref({...cart.dados_comprador});
const abrirFormularioCompleto = ref(false)
const alterar = ref(false)

const mostrarBotaoFinalizar = computed(() => {
  return dadosCompradorMinimo() && campoIdentificacaoPreechido()
})

const dadosCompradorMinimo = () => {
  return dados_comprador.value.nome &&
      dados_comprador.value.sobrenome &&
      dados_comprador.value.email &&
      dados_comprador.value.telefone
}

const campoIdentificacaoPreechido = () => {
  // deve verificar se um dos campos foi preenchido conforme o número máximo de cada um
  return (dados_comprador.value.tipo_pessoa?.id === 'pf' && dados_comprador.value.cpf?.length === 14) ||
      (dados_comprador.value.tipo_pessoa?.id === 'pj' && dados_comprador.value.cnpj?.length === 18)
  // se um ou outro estiverem preechidos corretamente, retorna true
}

const abrirFormularioPagamento = async () => {
  await cart.updateBuyersInfo(dados_comprador.value)
  // emit('concluir', 'pagamento')
}

const salvarDadosComprador = async () => {
  // verifica se o comprador é PF ou PJ para obter o limite de caracteres
  if (dados_comprador.value?.tipo_pessoa?.id === 'pf') {
    // conta se chegou ao limite de caracteres para poder salvar o comprador
    if (dados_comprador.value.cpf?.length === 14) {
      await cart.saveBuyersInfo(dados_comprador.value)
    }
  }
  if (dados_comprador.value?.tipo_pessoa?.id === 'pj') {
    if (dados_comprador.value.cnpj?.length === 18) {
      await cart.saveBuyersInfo(dados_comprador.value)
    }
  }
}

const tipoPessoaSelecionada = (tipo) => {
  dados_comprador.value.tipo_pessoa = tipo
}

const abrirFormularioAlteracao = () => {
  abrirFormularioCompleto.value = true;
  alterar.value = true;
  dados_comprador.value = {...cart.dados_comprador}
}

const abrirFormularioNovo = () => {
  abrirFormularioCompleto.value = true;
  alterar.value = false;
  dados_comprador.value = {}
}

</script>